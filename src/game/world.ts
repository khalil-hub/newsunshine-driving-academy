/** Draws the road from the driver's seat, on one canvas. It moves nothing itself: scripts/game-ui.ts does. */
import { hourAt, INK, WHITE, YELLOW } from './day';
import { sprites, type Sprite, type SpriteName } from './sprites';
import { eased, layRoad, oncoming, type Placed } from './stage';

export type Burst = {
  /** Seconds since it went off; below 0 it is still to come. */
  age: number;
  /** Across the canvas from 0 to 1, and down it in pixels. */
  x: number;
  y: number;
  radius: number;
  colour: number;
};

export type World = ReturnType<typeof createWorld>;

const ASPHALT = '#5a6675';
const PAVEMENT = '#d4d2c8';
const GLOW = '#ffd678';
const fireColours = ['#ffd34d', '#ff6f61', '#7fe3ff', '#c79bff', '#9dffb0'];
/** The nearest that anything is drawn, in metres. */
const nearest = 1.4;
/** People and animals are a little larger than life, so that a phone shows them. */
const enlarged: [RegExp, number][] = [[/^kid/, 1.35], [/^gran/, 1.25], [/^cyclist/, 1.2], [/^cat/, 2]];
const scaleOf = new Map(
  Object.keys(sprites).map((name) => [name, enlarged.find(([pattern]) => pattern.test(name))?.[1] ?? 1]));
/** The digit painted on the road, on a grid of 3 by 5. */
const glyphs: Record<string, string> = { 5: '111100111001111' };

const spriteUrl = ({ width, height, svg }: Sprite) =>
  'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${svg}</svg>`);

/** `ids` are the questions on the way, in order: each has its scene in stage.ts. */
export function createWorld(canvas: HTMLCanvasElement, isStill: () => boolean, ids: string[]) {
  const c = canvas.getContext('2d')!;
  const road = layRoad(ids);
  /** The lit windows and lamps, apart, so that what stands in front can cover them. */
  const glow = document.createElement('canvas');
  const g = glow.getContext('2d')!;
  let width = 0;
  let height = 0;
  let density = 1;
  /** Pixels for one metre at a distance of one metre. */
  let focus = 370;
  const pictures: Partial<Record<SpriteName, HTMLCanvasElement>> = {};

  const camera = {
    x: 0,
    z: 0,
    /** Eye height in metres, and the horizon in pixels: both follow from the gap between the panels. */
    eye: 2.2,
    horizon: 300,
    /** The gap that the panels leave, in pixels, and the one it is moving to. */
    top: 200,
    bottom: 460,
    /** The middle of the gap from left to right, as a share of the width. */
    middle: 0.5,
    goal: { top: 200, bottom: 460, middle: 0.5 },
    /** The lean into a turn, -1 to 1, and a knock up or down in pixels. */
    lean: 0,
    jolt: 0,
    /** The time of day, counted in stops. */
    time: 0,
  };
  const scene = {
    stop: 0,
    /** Whether the answer to the question at this stop is being shown, and for how many seconds. */
    revealing: false,
    shown: 0,
    /** Seconds since the oncoming truck set off; null without one. */
    truck: null as number | null,
    /** Seconds since the car last drove off. */
    leaving: 0,
    bursts: [] as Burst[],
  };

  const screenX = (x: number, distance: number) =>
    width * camera.middle + camera.lean * 26 + ((x - camera.x) * focus) / distance;
  const screenY = (distance: number, up = 0) => camera.horizon + ((camera.eye - up) * focus) / distance;

  function shape(colour: string, points: [number, number][]) {
    c.fillStyle = colour;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  }

  /** A rectangle on the ground. */
  function paint(x0: number, x1: number, z0: number, z1: number, colour: string) {
    const near = Math.max(nearest, z0 - camera.z);
    const far = z1 - camera.z;
    if (far < nearest || z0 - camera.z > 230) return;
    shape(colour, [
      [screenX(x0, near), screenY(near)], [screenX(x1, near), screenY(near)],
      [screenX(x1, far), screenY(far)], [screenX(x0, far), screenY(far)],
    ]);
  }

  /** Paints words on the road, from the bottom up as far as `share`. "m" is written small and wide. */
  function paintText(text: string, x: number, z: number, w: number, h: number, colour: string, share: number) {
    let left = x;
    for (const char of text) {
      if (char === 'm') {
        const u = w / 4;
        for (const [a, b, across, up] of [[0, 0, 1, 3], [1.5, 0, 1, 3], [3, 0, 1, 3], [0, 2.4, 4, 0.7]] as const)
          paint(left + a * u, left + (a + across) * u, z + (b * h) / 5, z + (Math.min(5 * share, b + up) * h) / 5, colour);
        left += w * 1.3;
        continue;
      }
      [...glyphs[char]!].forEach((on, i) => {
        const row = 4 - Math.floor(i / 3);
        const column = i % 3;
        if (on === '1' && row / 5 < share)
          paint(left + (column * w) / 3, left + ((column + 1) * w) / 3 + 0.01, z + (row * h) / 5, z + ((row + 1) * h) / 5 + 0.02, colour);
      });
      left += w * 1.25;
    }
  }

  /** The painted diamond that warns of a crosswalk ahead. */
  function paintDiamond(x: number, z: number) {
    for (const [size, colour] of [[1, WHITE], [0.62, ASPHALT]] as const) {
      const corners = ([[0, -2.5], [0.75, 0], [0, 2.5], [-0.75, 0]] as const)
        .map(([a, b]) => ({ x: x + a * size, distance: z + b * size - camera.z }));
      if (corners.every(({ distance }) => distance >= nearest))
        shape(colour, corners.map((p) => [screenX(p.x, p.distance), screenY(p.distance)]));
    }
  }

  /** How far the answer at the scene `i` has been painted on the road. */
  function painted(i: number, seconds: number) {
    if (scene.stop > i + 1) return 1;
    if (scene.stop < i + 1 || !scene.revealing) return 0;
    return isStill() ? 1 : eased(scene.shown, 0, seconds);
  }

  /** The crosswalk of a scene, with its diamond before it and the stop line at `line`. */
  function paintCrosswalk(z: number, line: number) {
    paint(-0.08, 0.08, z - 14, z + line, WHITE);
    paintDiamond(-1.75, z - 9);
    paint(-3.05, -0.1, z + line, z + line + 0.45, WHITE);
    for (let i = 0; i < 7; i++) paint(-3 + i * 0.9, -2.55 + i * 0.9, z + 9.8, z + 13, WHITE);
    paint(0.1, 3.05, z + 15, z + 15.45, WHITE);
  }

  /** What is painted on the ground of each scene: `z` is where the car waits, `i` its place in the drive. */
  const grounds: Record<string, (z: number, i: number) => void> = {
    // Two tracks, and a stop line on each side.
    'railway-crossing'(z) {
      paint(-0.08, 0.08, z - 6, z + 7, WHITE);
      paint(-3.05, -0.1, z + 7.3, z + 7.75, WHITE);
      paint(-60, 60, z + 10.2, z + 14.6, '#8a8378');
      paint(-3.3, 3.3, z + 10.2, z + 14.6, '#4c5664');
      for (const rail of [10.7, 11.77, 13, 14.07])
        paint(-60, 60, z + rail - 0.05, z + rail + 0.05, '#e3e8ec');
      paint(0.1, 3.05, z + 16.6, z + 17, WHITE);
    },
    // The answer paints the 5 m before the intersection.
    'stopping-near-intersection'(z, i) {
      paint(-0.08, 0.08, z - 6, z + 11.6, WHITE);
      paint(-60, 60, z + 12.2, z + 20.2, PAVEMENT);
      paint(-60, 60, z + 13, z + 19.4, ASPHALT);
      const zone = painted(i, 0.5);
      if (zone === 0) return;
      paint(-3.05, -0.1, z + 13 - 5 * zone, z + 13, '#d61f3c');
      paintText('5m', -2.6, z + 8.7, 0.9, 3.4, WHITE, zone);
    },
    'pedestrian-at-crosswalk': (z) => paintCrosswalk(z, 7.7),
    'stopped-car-at-crosswalk': (z) => paintCrosswalk(z, 8.6),
  };

  function drawGround(field: string) {
    c.fillStyle = field;
    c.fillRect(0, camera.horizon - 1, width, height);
    for (const { from, to, plain } of road.stretches) {
      const end = Math.min(to, camera.z + 230);
      const [pavement, edge] = plain ? [3.9, 2.7] : [5.2, 3.3];
      paint(-pavement, pavement, from, end, PAVEMENT);
      paint(-edge, edge, from, end, ASPHALT);
      if (plain) continue;
      paint(-3.2, -3.05, from, end, WHITE);
      paint(3.05, 3.2, from, end, WHITE);
      for (let z = Math.ceil((from - 4) / 8) * 8 + 4; z < end - 4; z += 8)
        if (!road.stops.slice(1, -1).some((s) => z > s + 2 && z < s + 20)) paint(-0.08, 0.08, z, z + 4, WHITE);
    }
    road.ids.forEach((id, i) => grounds[id]?.(road.stops[i + 1]!, i));
  }

  /** The limit on this road, as the car would show it: a label in the air, so that it is not taken for a marking. */
  function drawLimit() {
    const i = road.ids.indexOf('unmarked-road-speed-limit');
    if (i < 0 || scene.stop !== i + 1) return;
    const share = painted(i, 0.35);
    if (share === 0) return;
    const gap = camera.bottom - camera.top;
    const size = Math.max(20, Math.min(46, gap * 0.17));
    const [w, h] = [size * 3.9, size * 1.6];
    c.save();
    c.translate(width * camera.middle, camera.top + Math.min(gap * 0.08, 24) + h / 2);
    c.scale(0.7 + 0.3 * share, 0.7 + 0.3 * share);
    c.globalAlpha = share;
    c.fillStyle = INK;
    c.beginPath();
    c.roundRect(-w / 2, -h / 2, w, h, h * 0.28);
    c.fill();
    c.strokeStyle = WHITE;
    c.lineWidth = 2;
    c.stroke();
    c.textBaseline = 'alphabetic';
    c.fillStyle = YELLOW;
    c.font = `${size}px 'Dela Gothic One', sans-serif`;
    c.textAlign = 'right';
    c.fillText('30', size * 0.22, size * 0.37);
    c.fillStyle = WHITE;
    c.font = `700 ${size * 0.44}px 'LINE Seed JP', sans-serif`;
    c.textAlign = 'left';
    c.fillText('km/h', size * 0.4, size * 0.37);
    c.restore();
  }

  function drawHills(colour: string, base: number, swell: number, shift: number) {
    const points: [number, number][] = [[0, camera.horizon + 1]];
    for (let i = 0; i <= 24; i++) {
      const x = (i / 24) * width;
      const u = (x - width / 2) / 150 + shift;
      points.push([x, camera.horizon - (base + swell * (Math.sin(u * 1.3) + Math.sin(u * 0.61 + 2) * 0.8 + 1.6))]);
    }
    shape(colour, [...points, [width, camera.horizon + 1]]);
  }

  function drawSky(dark: number, top: string, middle: string, low: string) {
    const sky = c.createLinearGradient(0, 0, 0, camera.horizon);
    sky.addColorStop(0, top);
    sky.addColorStop(0.55, middle);
    sky.addColorStop(1, low);
    c.fillStyle = sky;
    c.fillRect(0, 0, width, camera.horizon + 2);
    if (dark > 0.5) {
      c.fillStyle = WHITE;
      c.globalAlpha = (dark - 0.5) * 1.6;
      for (let i = 0; i < 46; i++) {
        const size = i % 5 ? 1.5 : 2.5;
        c.fillRect((i * 197.3) % width, (i * 83.7) % (camera.horizon * 0.8), size, size);
      }
      c.globalAlpha = 1;
    }
    const cloud = pictures.cloud;
    if (!cloud) return;
    const gap = camera.bottom - camera.top;
    const size = Math.min(1, width / 900 + 0.42) * Math.max(150, Math.min(300, gap * 0.95));
    const drift = camera.lean * 14;
    c.globalAlpha = 1 - dark * 0.86;
    c.drawImage(cloud, width * 0.55 + drift, camera.horizon - size * 0.62, size * 1.7, size * 0.81);
    c.drawImage(cloud, -size * 0.55 + drift, camera.horizon - size * 0.42, size * 1.25, size * 0.6);
    c.globalAlpha = 1;
  }

  function drawBarrier(x: number, y: number, metre: number, { down, way }: NonNullable<Placed['barrier']>) {
    const length = 3.7 * metre;
    const bands = 9;
    c.save();
    c.translate(x, y);
    c.scale(way, 1);
    c.rotate(-(1 - down) * 1.42);
    for (let i = 0; i < bands; i++) {
      c.fillStyle = i % 2 ? INK : YELLOW;
      c.fillRect((i * length) / bands, -0.07 * metre, length / bands + 0.5, 0.14 * metre);
    }
    c.restore();
  }

  /** The wires from one pole to the next one nearer the car. */
  function drawWires(farther: Placed, nearer: Placed) {
    const [d1, d2] = [farther.z - camera.z, nearer.z - camera.z];
    if (d2 <= 2.2) return;
    c.strokeStyle = 'rgba(18, 35, 63, 0.55)';
    c.lineWidth = 1;
    for (const side of [-0.7, 0.7]) {
      const [x1, y1] = [screenX(farther.x + side, d1), screenY(d1, 8.6)];
      const [x2, y2] = [screenX(nearer.x + side, d2), screenY(d2, 8.6)];
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + (focus / d2) * 0.5, x2, y2);
      c.stroke();
    }
  }

  /** Everything that stands or moves, the farthest first. What gives light goes to `glow` too. */
  function drawThings(dark: number) {
    const lit = dark > 0.2;
    if (lit) g.clearRect(0, 0, glow.width, glow.height);
    const things = road.scenery.filter(({ z }) => z - camera.z > 2.2 && z - camera.z < 120);
    road.scenes.forEach(({ movers }, i) => {
      const z = road.stops[i + 1]!;
      if (z + 20 < camera.z || z - 60 > camera.z) return;
      const now = i + 1 === scene.stop && scene.revealing;
      const past = i + 1 < scene.stop;
      const t = now ? scene.shown || 0.001 : past ? 9 : 0;
      for (const mover of movers(t, now && isStill(), past ? scene.leaving : 0))
        things.push({ ...mover, z: z + mover.z });
    });
    if (scene.truck !== null) {
      const truck = oncoming(scene.truck);
      things.push({ ...truck, z: truck.z + camera.z });
    }
    things.sort((a, b) => b.z - a.z);

    const poles = things.filter(({ name }) => name === 'pole');
    for (const thing of things) {
      const distance = thing.z - camera.z;
      const picture = pictures[thing.name];
      if (distance < 2.2 || !picture) continue;
      const sprite: Sprite = sprites[thing.name];
      const scale = (focus / distance / 100) * scaleOf.get(thing.name)!;
      const [w, h] = [sprite.width * scale, sprite.height * scale];
      const [x, y] = [screenX(thing.x, distance), screenY(distance)];
      if (x + w < -40 || x - w > width + 40) continue;
      if (distance > 70) c.globalAlpha = Math.max(0, (120 - distance) / 50);
      const copyTo = (layer: CanvasRenderingContext2D) => {
        layer.save();
        layer.translate(x, y - h);
        if (thing.flip) layer.scale(-1, 1);
        layer.drawImage(picture, -w / 2, 0, w, h);
        layer.restore();
      };
      copyTo(c);
      c.globalAlpha = 1;
      if (thing.barrier) drawBarrier(x, y - (1.02 * focus) / distance, focus / distance, thing.barrier);
      if (thing.name === 'pole') {
        const following = poles[poles.indexOf(thing) + 1];
        if (following) drawWires(thing, following);
      }
      if (!lit) continue;
      g.globalCompositeOperation = 'destination-out';
      copyTo(g);
      g.globalCompositeOperation = 'source-over';
      if (distance >= 80) continue;
      g.fillStyle = thing.name === 'shop' || thing.name === 'vending' ? '#e8fbff' : GLOW;
      for (const [left, top, wide, high] of sprite.lights ?? [])
        g.fillRect(x - w / 2 + left * scale, y - h + top * scale, wide * scale, high * scale);
    }
  }

  function drawHeadlights() {
    const beam = c.createRadialGradient(
      width * camera.middle, camera.bottom + 20, 10, width * camera.middle, camera.bottom, focus * 0.75);
    beam.addColorStop(0, 'rgba(255, 214, 130, 0.42)');
    beam.addColorStop(1, 'rgba(255, 214, 130, 0)');
    c.fillStyle = beam;
    c.globalCompositeOperation = 'lighter';
    c.beginPath();
    c.moveTo(screenX(camera.x - 1.7, 4), height);
    c.lineTo(screenX(camera.x - 4.5, 30), screenY(30));
    c.lineTo(screenX(camera.x + 5, 30), screenY(30));
    c.lineTo(screenX(camera.x + 2.5, 4), height);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }

  function drawLanterns() {
    const y = camera.horizon - 10;
    const count = Math.max(7, Math.round(width / 64));
    c.strokeStyle = '#c9d0ff';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-10, y - 26);
    c.quadraticCurveTo(width / 2, y + 22, width + 10, y - 26);
    c.stroke();
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const x = u * width;
      const top = y - 26 + 96 * u * (1 - u);
      const halo = c.createRadialGradient(x, top + 12, 2, x, top + 12, 30);
      halo.addColorStop(0, 'rgba(255, 120, 80, 0.5)');
      halo.addColorStop(1, 'rgba(255, 120, 80, 0)');
      c.fillStyle = halo;
      c.fillRect(x - 30, top - 18, 60, 60);
      c.fillStyle = '#ff5b45';
      c.beginPath();
      c.ellipse(x, top + 12, 8.5, 11, 0, 0, 7);
      c.fill();
      c.fillStyle = GLOW;
      c.fillRect(x - 5, top + 1, 10, 2.5);
      c.fillRect(x - 5, top + 21, 10, 2.5);
    }
  }

  function drawFireworks() {
    for (const { age, x, y, radius, colour } of scene.bursts) {
      if (age < 0) continue;
      const spread = 1 - (1 - Math.min(1, age / 0.9)) ** 3;
      const fade = age < 1 ? 1 : Math.max(0.72, 1 - (age - 1) * 0.2);
      c.strokeStyle = c.fillStyle = fireColours[colour % fireColours.length]!;
      c.lineCap = 'round';
      c.lineWidth = 2;
      for (const [rays, reach] of [[18, 1], [10, 0.52]] as const)
        for (let i = 0; i < rays; i++) {
          const angle = (i / rays) * 2 * Math.PI + colour + (reach < 1 ? 0.3 : 0);
          const r = radius * spread * reach;
          const [cx, cy] = [x * width, y];
          const [tipX, tipY] = [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r + spread ** 2 * radius * 0.12];
          c.globalAlpha = fade * 0.7;
          c.beginPath();
          c.moveTo(cx + Math.cos(angle) * r * 0.62, cy + Math.sin(angle) * r * 0.62);
          c.lineTo(tipX, tipY);
          c.stroke();
          c.globalAlpha = fade;
          c.beginPath();
          c.arc(tipX, tipY, 2.4, 0, 7);
          c.fill();
        }
      c.globalAlpha = 1;
    }
  }

  /** Sets the horizon and the eye height so that the road fills the gap between the panels. */
  function aim() {
    const gap = camera.bottom - camera.top;
    // Lower at the festival, for the fireworks.
    const night = Math.max(0, camera.time - road.last + 1);
    camera.horizon = camera.top + gap * (0.4 + 0.22 * night) + camera.jolt;
    camera.eye = Math.max(1.05, Math.min(3.1, ((camera.bottom - camera.horizon) * 6.6) / focus));
  }

  function draw() {
    if (!width) return;
    aim();
    const hour = hourAt(camera.time);
    const { dark } = hour;
    c.setTransform(density, 0, 0, density, 0, 0);
    drawSky(dark, hour.skyTop, hour.skyMiddle, hour.skyLow);
    drawHills(hour.hillsFar, 10, 9, 1.2);
    drawHills(hour.hillsNear, 3, 7, 4.1);
    drawGround(hour.field);
    drawThings(dark);
    if (camera.time > 2) {
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = hour.tint;
      c.fillRect(0, 0, width, height);
      c.globalCompositeOperation = 'source-over';
    }
    if (dark > 0.2) {
      c.globalAlpha = Math.min(1, dark * 1.1);
      c.drawImage(glow, 0, 0, width, height);
      c.globalAlpha = 1;
      if (dark > 0.4 && scene.stop < road.last) drawHeadlights();
    }
    drawLimit();
    if (scene.stop === road.last) {
      drawFireworks();
      drawLanterns();
    }
  }

  /** Fits the canvas to its box. */
  function resize() {
    const box = canvas.getBoundingClientRect();
    [width, height] = [box.width, box.height];
    density = Math.min(2, devicePixelRatio || 1);
    canvas.width = width * density;
    canvas.height = height * density;
    // Soft light needs no more than one dot for each pixel.
    glow.width = width;
    glow.height = height;
    focus = Math.max(330, Math.min(620, width * 0.95));
  }

  /** Draws each picture once to a small bitmap, so that a frame only copies them. */
  async function load() {
    await Promise.all(Object.entries(sprites).map(async ([name, sprite]: [string, Sprite]) => {
      const image = new Image();
      image.src = spriteUrl(sprite);
      try {
        await image.decode();
      } catch {
        return; // The scene does without it.
      }
      /** How near the car gets to it, in metres. */
      const near = /house|shop|tree|pine|pole|lamp/.test(name) ? 9 : name === 'train' ? 12 : 6;
      const pixels = (sprite.width / 100) * (620 / near) * Math.min(2, devicePixelRatio || 1);
      const bitmap = document.createElement('canvas');
      bitmap.width = Math.ceil(Math.min(1100, Math.max(60, pixels)));
      bitmap.height = Math.ceil((bitmap.width * sprite.height) / sprite.width);
      bitmap.getContext('2d')!.drawImage(image, 0, 0, bitmap.width, bitmap.height);
      pictures[name as SpriteName] = bitmap;
    }));
  }

  /** Tells the camera which gap the panels leave: from top to bottom in pixels, and its middle across. */
  function frame(top: number, bottom: number, middle: number, atOnce: boolean) {
    camera.goal = { top, bottom, middle };
    if (atOnce) Object.assign(camera, camera.goal);
  }

  return { road, camera, scene, draw, resize, load, frame };
}
