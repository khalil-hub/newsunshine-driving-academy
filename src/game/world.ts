/** Draws the road from the driver's seat, on one canvas. It moves nothing itself: scripts/game-ui.ts does. */
import type { SceneId } from '../data/questions';
import { hourAt, INK, WHITE, YELLOW } from './day';
import { scenes, type Brush, type Moment } from './scenes';
import { sprites, type Sprite, type SpriteName } from './sprites';
import { lastStop, oncoming, sceneryFor, stops, stretchesOf, type Placed } from './stage';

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
const enlarged: [RegExp, number][] = [[/^kid/, 1.35], [/^gran/, 1.25], [/^cyclist/, 1.2], [/^cat/, 2], [/^suit/, 1.15], [/^scooter/, 1.15], [/^bowl/, 1.4], [/^mikan/, 0.9]];
const scaleOf = new Map(
  Object.keys(sprites).map((name) => [name, enlarged.find(([pattern]) => pattern.test(name))?.[1] ?? 1]));
const spriteUrl = ({ width, height, svg }: Sprite) =>
  'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${svg}</svg>`);

export function createWorld(canvas: HTMLCanvasElement, isStill: () => boolean) {
  const c = canvas.getContext('2d')!;
  /** The lit windows and lamps, apart, so that what stands in front can cover them. */
  const glow = document.createElement('canvas');
  const g = glow.getContext('2d')!;
  let width = 0;
  let height = 0;
  let density = 1;
  /** Pixels for one metre at a distance of one metre. */
  let focus = 370;
  /** The same on this frame, and how far the picture is shifted: a glance brings someone nearer the middle. */
  let zoom = 1;
  let pan = 0;
  const pictures: Partial<Record<SpriteName, HTMLCanvasElement>> = {};

  let marks: (() => void)[] = [];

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
    /** What a button on either edge of the road covers, in pixels. */
    edge: 0,
    goal: { top: 200, bottom: 460, middle: 0.5, edge: 0 },
    /** The lean into a turn, -1 to 1, and a knock up or down in pixels. */
    lean: 0,
    jolt: 0,
    /** How far the driver has turned to look at whoever is there, 0 to 1. */
    glance: 0,
    /** The time of day, counted in stops. */
    time: 0,
  };
  let road: readonly SceneId[] = [];
  let scenery: Placed[] = [];
  let stretches: ReturnType<typeof stretchesOf> = [];
  const scene = {
    stop: 0,
    /** Whether the answer on show is right, and how it was at the stop before. */
    right: true,
    before: true,
    /** 1 just after hard braking, then down to 0. */
    shock: 0,
    /** Whether the answer to the question at this stop is being shown, and for how many seconds. */
    revealing: false,
    shown: 0,
    /** Seconds since the oncoming truck set off; null without one. */
    truck: null as number | null,
    /** Seconds since the visitor chose to drive on, from this stop or the one before. */
    left: 0,
    bursts: [] as Burst[],
  };

  const screenX = (x: number, distance: number) =>
    middle() - pan + camera.lean * 26 + ((x - camera.x) * focus * zoom) / distance;
  const screenY = (distance: number, up = 0) => camera.horizon + ((camera.eye - up) * focus * zoom) / distance;

  /** The gap runs from the left edge, twice as far as its middle. */
  const middle = () => width * camera.middle;
  const span = () => 2 * middle();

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

  function paintOval(x: number, z: number, w: number, length: number, colour: string) {
    const points = Array.from({ length: 24 }, (_, i) => [
      x + (Math.cos((i / 12) * Math.PI) * w) / 2,
      Math.max(nearest, z + (Math.sin((i / 12) * Math.PI) * length) / 2 - camera.z),
    ] as const);
    if (points.some(([, distance]) => distance > nearest))
      shape(colour, points.map(([across, distance]) => [screenX(across, distance), screenY(distance)]));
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

  /** Where the scene at a stop has got to. */
  function momentAt(stop: number): Moment {
    if (stop > scene.stop) return { t: 0, right: true, left: 0 };
    if (stop < scene.stop) return { t: 99, right: scene.before, left: stop === scene.stop - 1 ? scene.left : 99 };
    return scene.revealing
      ? { t: isStill() ? 99 : scene.shown || 0.001, right: scene.right, left: scene.left }
      : { t: 0, right: true, left: 0 };
  }
  /** The scenes near enough to see, each with its place and moment. */
  const nearby = () =>
    road.flatMap((id, i) => {
      const z = stops[i + 1]!;
      return z + 24 < camera.z || z - 60 > camera.z ? [] : [{ scene: scenes[id], z, m: momentAt(i + 1), stop: i + 1 }];
    });
  const brushAt = (z: number): Brush => ({
    fill: (x0, x1, z0, z1, colour) => paint(x0, x1, z + z0, z + z1, colour),
    oval: (x, at, w, length, colour) => paintOval(x, z + at, w, length, colour),
    diamond: (x, at) => paintDiamond(x, z + at),
  });

  function drawGround(field: string) {
    c.fillStyle = field;
    c.fillRect(0, camera.horizon - 1, width, height);
    const bare = road.flatMap((id, i) =>
      [scenes[id].solid, scenes[id].gap].flatMap((range) => (range ? [[stops[i + 1]! + range[0] - 4, stops[i + 1]! + range[1]]] : [])));
    for (const { from, to, narrow } of stretches) {
      const end = Math.min(to, camera.z + 230);
      const [pavement, edge] = narrow ? [3.9, 2.7] : [5.2, 3.3];
      paint(-pavement, pavement, from, end, PAVEMENT);
      paint(-edge, edge, from, end, ASPHALT);
      if (narrow) continue;
      paint(-3.2, -3.05, from, end, WHITE);
      paint(3.05, 3.2, from, end, WHITE);
      for (let z = Math.ceil((from - 4) / 8) * 8 + 4; z < end - 4; z += 8)
        if (!bare.some(([first, last]) => z > first! && z < last!)) paint(-0.08, 0.08, z, z + 4, WHITE);
    }
    for (const { scene: here, z, m } of nearby()) {
      if (here.solid) paint(-0.08, 0.08, z + here.solid[0], z + here.solid[1], WHITE);
      here.ground?.(brushAt(z), m);
    }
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
    const things: Placed[] = scenery.filter(({ z }) => z - camera.z > 2.2 && z - camera.z < 120);
    for (const { scene: here, z, m } of nearby())
      things.push(...here.things(m).map((thing) => ({ ...thing, z: thing.z + z })));
    if (scene.truck !== null) {
      const truck = oncoming(scene.truck);
      things.push({ ...truck, z: truck.z + camera.z });
    }
    things.sort((a, b) => b.z - a.z);

    const poles = things.filter(({ name }) => name === 'pole');
    marks = [];
    for (const thing of things) {
      const distance = thing.z - camera.z;
      const picture = pictures[thing.name];
      if (distance < 2.2 || !picture) continue;
      const sprite: Sprite = sprites[thing.name];
      const scale = ((focus * zoom) / distance / 100) * scaleOf.get(thing.name)! * (thing.size ?? 1);
      const [w, h] = [sprite.width * scale, sprite.height * scale];
      const [x, y] = [screenX(thing.x, distance), screenY(distance, thing.up)];
      if (x + w < -40 || x - w > width + 40) continue;
      if (distance > 70) c.globalAlpha = Math.max(0, (120 - distance) / 50);
      if (thing.name === 'cheer' || thing.name === 'alert') {
        // Drawn last, so that the dusk does not dim them.
        marks.push(() => c.drawImage(picture, x - w / 2, y - h, w, h));
        continue;
      }
      const copyTo = (layer: CanvasRenderingContext2D) => {
        layer.save();
        if (thing.alpha !== undefined) layer.globalAlpha = thing.alpha;
        layer.translate(x, y);
        if (thing.flip) layer.scale(-1, 1);
        if (thing.turn) layer.rotate((thing.turn * Math.PI) / 180);
        layer.drawImage(picture, -w / 2, -h, w, h);
        layer.restore();
      };
      copyTo(c);
      c.globalAlpha = 1;
      if (thing.barrier) drawBarrier(x, y - (1.02 * focus * zoom) / distance, (focus * zoom) / distance, thing.barrier);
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
      middle(), camera.bottom + 20, 10, middle(), camera.bottom, focus * 0.75);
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

  /** White lines that rush in from the edges, as in a comic, when the car brakes hard. */
  function drawShock() {
    if (scene.shock <= 0) return;
    const [cx, cy] = [middle(), (camera.top + camera.bottom) / 2];
    const reach = Math.hypot(width, height);
    c.fillStyle = `rgba(255, 255, 255, ${0.75 * scene.shock})`;
    for (let i = 0; i < 44; i++) {
      const angle = (i / 44) * 2 * Math.PI + (i % 3) * 0.05;
      const inner = Math.max(span() * 0.36, 130) * (1 + ((i * 7) % 5) * 0.09 + (1 - scene.shock) * 0.8);
      const [across, down] = [Math.cos(angle), Math.sin(angle)];
      const half = 5 + (i % 4) * 3;
      c.beginPath();
      c.moveTo(cx + across * inner, cy + down * inner * 0.7);
      c.lineTo(cx + across * reach - down * half * 2, cy + down * reach + across * half * 2);
      c.lineTo(cx + across * reach + down * half * 2, cy + down * reach - across * half * 2);
      c.fill();
    }
  }

  /** Water on the windscreen. */
  function drawDrops(share: number) {
    c.globalAlpha = share;
    for (let i = 0; i < 22; i++) {
      const x = ((i * 137.5) % 360) / 360 * span();
      const y = camera.top + (((i * 71.3) % 100) / 100) * (camera.bottom - camera.top);
      const size = 3 + (i % 4) * 2;
      c.fillStyle = 'rgba(210, 238, 252, 0.75)';
      c.beginPath();
      c.moveTo(x, y - size * 2.2);
      c.quadraticCurveTo(x + size * 1.3, y, x, y + size);
      c.quadraticCurveTo(x - size * 1.3, y, x, y - size * 2.2);
      c.fill();
      c.fillStyle = WHITE;
      c.fillRect(x - size * 0.35, y - size * 0.4, 1.6, size * 0.6);
    }
    c.globalAlpha = 1;
  }

  /** The mirror inside the windscreen, with the ambulance this many metres behind. */
  function drawMirror(behind: number, alarmed: boolean) {
    // It grows when the ambulance is stuck: as large as the gap allows.
    const grown = alarmed && !isStill() ? Math.min(1, scene.shown / 0.4) : Number(alarmed);
    const small = Math.min(190, Math.max(112, span() * 0.34));
    const w = small + grown * Math.max(0, Math.min(small * 0.75, (camera.bottom - camera.top - 24) / 0.46 - small));
    const h = w * 0.46;
    const [x, y] = [Math.max(camera.edge + 12, middle() - 330), camera.top + 6];
    const box = (inset: number) => {
      c.beginPath();
      c.roundRect(x + inset, y + inset, w - 2 * inset, h - 2 * inset, h * 0.3 - inset * 0.6);
    };
    c.fillStyle = INK;
    c.fillRect(x + w / 2 - 5, y - 12, 10, 16);
    box(0);
    c.fill();
    c.save();
    box(4);
    c.clip();
    const { skyTop, skyLow, field, tint } = hourAt(camera.time);
    const level = y + h * 0.42;
    const sky = c.createLinearGradient(0, y, 0, level);
    sky.addColorStop(0, skyTop);
    sky.addColorStop(1, skyLow);
    c.fillStyle = sky;
    c.fillRect(x, y, w, h);
    c.fillStyle = field;
    c.fillRect(x, level, w, h);
    const centre = x + w / 2;
    shape(ASPHALT, [[centre - 1, level], [centre + 3, level], [centre + w * 0.95, y + h], [centre - w * 0.4, y + h]]);
    shape(WHITE, [[centre + 1, level], [centre + 1.6, level], [centre + w * 0.27, y + h], [centre + w * 0.23, y + h]]);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = tint;
    c.fillRect(x, y, w, h);
    c.globalCompositeOperation = 'source-over';
    const flash = `ambulanceFront${1 + (Math.floor((scene.shown + scene.left) * 5) % 2)}` as SpriteName;
    const picture = pictures[flash];
    if (picture) {
      const high = (h * 3.7) / behind;
      const wide = (high * 200) / 228;
      const aside = Math.max(0, 5 - behind) * w * 0.2;
      c.drawImage(picture, centre - wide / 2 + aside, level + high * 0.38 - high * 0.62, wide, high);
    }
    c.restore();
    c.strokeStyle = alarmed ? '#ff4a5a' : WHITE;
    c.lineWidth = alarmed ? 4 : 2;
    box(0);
    c.stroke();
  }

  /** Dark tags with yellow words. One at 0, 0 hangs just above the panel, like a reading on the dashboard. */
  function drawLabels() {
    for (const { scene: here, z, m, stop } of nearby())
      if (stop === scene.stop)
        for (const label of here.labels?.(m) ?? []) {
          const size = label.z ? 17 : 24;
          c.font = `800 ${size}px "LINE Seed JP", sans-serif`;
          const w = c.measureText(label.text).width + size;
          const h = size * 1.6;
          const distance = z + label.z - camera.z;
          const x = label.z
            ? Math.max(w / 2 + 8, screenX(label.x, distance))
            : middle() + label.x * (Math.min(span() - 2 * camera.edge, 640) / 2 - w / 2 - 14);
          const y = label.z ? Math.min(camera.bottom - h / 2 - 6, screenY(distance, label.up)) : camera.bottom - h / 2 - 12;
          c.fillStyle = INK;
          c.beginPath();
          c.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
          c.fill();
          c.strokeStyle = WHITE;
          c.lineWidth = 2;
          c.stroke();
          c.fillStyle = YELLOW;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(label.text, x, y + 1);
        }
  }

  /** Sets the horizon and the eye height so that the road fills the gap between the panels. */
  function aim() {
    const gap = camera.bottom - camera.top;
    // Lower at the festival, for the fireworks.
    const night = Math.max(0, camera.time - lastStop + 1);
    camera.horizon = camera.top + gap * (0.4 + 0.22 * night) + camera.jolt;
    camera.eye = Math.max(1.05, Math.min(3.1, ((camera.bottom - camera.horizon) * 6.6) / focus));
    const id = road[scene.stop - 1];
    const look = id && scenes[id].look?.[scene.right ? 'right' : 'wrong'];
    zoom = 1;
    pan = 0;
    if (!look || !camera.glance) return;
    // As near as the gap has room for, from their feet to the mark over their head.
    const distance = stops[scene.stop]! + look[1] - camera.z;
    camera.horizon += gap * 0.12 * camera.glance;
    const room = ((camera.horizon - camera.top - 4) * distance) / (Math.max(0.1, look[2] - camera.eye) * focus);
    const ground = distance - look[1] + (scenes[id].near ?? look[1]);
    const footing = ((camera.bottom - camera.horizon - 5) * ground) / (camera.eye * focus);
    zoom = 1 + (Math.max(0.6, Math.min(1.35, room, footing)) - 1) * camera.glance;
    const aside = ((look[0] - camera.x) * focus * zoom) / distance;
    const most = Math.min(span() * 0.2, 260);
    pan = (aside - Math.max(-most, Math.min(most, aside))) * camera.glance;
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
      if (dark > 0.4 && scene.stop < lastStop) drawHeadlights();
    }
    for (const { scene: here, m, stop } of nearby()) {
      if (stop !== scene.stop) continue;
      const red = here.glow?.(m) ?? 0;
      if (red > 0) {
        const light = c.createRadialGradient(
          middle(), camera.horizon, width * 0.2, middle(), camera.horizon, Math.max(width, 500) * 0.75);
        light.addColorStop(0, 'rgba(255, 30, 50, 0)');
        light.addColorStop(1, 'rgba(255, 30, 50, 0.6)');
        c.globalAlpha = red;
        c.fillStyle = light;
        c.fillRect(0, 0, width, height);
        c.globalAlpha = 1;
      }
      const wet = here.wet?.(m) ?? 0;
      if (wet > 0) drawDrops(wet);
      const behind = here.mirror?.(m) ?? null;
      if (behind !== null) drawMirror(behind, m.t > 0 && !m.right);
    }
    for (const mark of marks) mark();
    drawShock();
    drawLabels();
    if (scene.stop === lastStop) {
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
      const near = /house|shop|tree|pine|pole|lamp/.test(name) ? 9 : name.startsWith('train') ? 12 : 6;
      const pixels = (sprite.width / 100) * (620 / near) * Math.min(2, devicePixelRatio || 1);
      const bitmap = document.createElement('canvas');
      bitmap.width = Math.ceil(Math.min(1100, Math.max(60, pixels)));
      bitmap.height = Math.ceil((bitmap.width * sprite.height) / sprite.width);
      bitmap.getContext('2d')!.drawImage(image, 0, 0, bitmap.width, bitmap.height);
      pictures[name as SpriteName] = bitmap;
    }));
  }

  /** Tells the camera which gap the panels leave. */
  function frame(goal: typeof camera.goal, atOnce: boolean) {
    camera.goal = goal;
    if (atOnce) Object.assign(camera, camera.goal);
  }

  /** Lays out the road for a drive: which scene stands at each of the five stops. */
  function lay(drive: readonly SceneId[]) {
    road = drive;
    scenery = sceneryFor(drive);
    stretches = stretchesOf(drive);
  }

  return { camera, scene, draw, resize, load, frame, lay, momentAt };
}
