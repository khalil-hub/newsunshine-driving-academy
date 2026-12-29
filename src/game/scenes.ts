/**
 * The eight scenes that a drive can meet. Any of them can stand at any of the five stops, at any hour.
 * z is metres ahead of where the car waits. The rules of the road that every scene keeps are checked in
 * tests/unit/stage.test.ts.
 *
 * Each scene has two endings. After a right answer the car stays where it should and whoever was there
 * passes and is pleased. After a wrong one the car rolls on as the answer said, brakes hard, and they are
 * startled; nobody is touched. Both endings stay as they are until the visitor drives on.
 */
import type { SceneId } from '../data/questions';
import { WHITE } from './day';
import type { SpriteName } from './sprites';
import type { Placed } from './stage';

export type Moment = {
  /** Seconds since the answer: 0 before it. Everything has come to rest by `restTime`. */
  t: number;
  right: boolean;
  /** Seconds since the visitor chose to drive on: 0 until then. */
  left: number;
};
export const restTime = 4;

/** What a scene draws the ground with. The first four numbers are x from and to, z from and to. */
export type Brush = {
  fill: (x0: number, x1: number, z0: number, z1: number, colour: string) => void;
  oval: (x: number, z: number, width: number, length: number, colour: string) => void;
  diamond: (x: number, z: number) => void;
};
/**
 * A few words that float over the road: they are no road marking. With z 0 they hang above the panel, on
 * the left (x -1) or the right (x 1), like a reading on the dashboard.
 */
export type Label = { text: string; x: number; z: number; up: number };

export type Scene = {
  /** Where across the road the car waits. */
  lane: number;
  /** Where no house or pole may stand, because something crosses there. */
  clear?: readonly [number, number];
  /** Where the centre line is solid, and where there is none. */
  solid?: readonly [number, number];
  gap?: readonly [number, number];
  /** A road without lines, narrower than the others. */
  narrow?: boolean;
  scenery?: Placed[];
  /** How far the car moves after the answer: metres on, and to the right. */
  roll?: (m: Moment) => number;
  veer?: (m: Moment) => number;
  /** The nearest ground that must still show then, in metres ahead of the stop. By default it is under their feet. */
  near?: number;
  /** Whom the driver looks at while the answer is read: metres across, ahead, and up to the mark on top. */
  look?: { right: readonly [number, number, number]; wrong: readonly [number, number, number] };
  /** Seconds that the car waits for the road to clear before it drives on. */
  wait: { right: number; wrong: number };
  ground?: (brush: Brush, m: Moment) => void;
  things: (m: Moment) => Placed[];
  labels?: (m: Moment) => Label[];
  /** How far behind the car the ambulance is, in metres; null when there is none in the mirror. */
  mirror?: (m: Moment) => number | null;
  /** Red light from behind, and water on the windscreen: 0 to 1. */
  glow?: (m: Moment) => number;
  wet?: (m: Moment) => number;
};

const smooth = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
/** 0 before a, 1 after b: eased, at one speed, or fast at first. */
export const eased = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const even = (t: number, a: number, b: number) => Math.min(Math.max((t - a) / (b - a), 0), 1);
const slowing = (t: number, a: number, b: number) => 1 - (1 - even(t, a, b)) ** 2;
/** Up and down again between a and b. */
const hop = (t: number, a: number, b: number) => Math.sin(even(t, a, b) * Math.PI);
/** Which of two pictures a walker shows. */
const step = (t: number, pace = 7) => 1 + (Math.floor(t * pace) % 2);
/** The car goes on as the wrong answer said, and brakes. */
const lurch = (metres: number, from = 0, to = 0.45) => ({ t, right }: Moment) =>
  right ? 0 : metres * slowing(t, from, to);

/** The mark over someone's head once they have met the car, for as long as the car stays. */
const over = (m: Moment, from: number, x: number, z: number, up: number): Placed[] => {
  if (m.t < from || m.left > 0.15) return [];
  const size = 0.78 * (1 + 0.5 * hop(m.t, from, from + 0.3)) * eased(m.t, from - 0.06, from + 0.12);
  return [{ name: m.right ? 'cheer' : 'alert', x, z: z - 0.05, up, size }];
};

/** The white line to stop at, from the kerb to the centre line. */
const stopLine = (brush: Brush, z: number) => brush.fill(-3.05, -0.1, z, z + 0.45, WHITE);
function crosswalk(brush: Brush, line: number) {
  brush.diamond(-1.75, -9);
  stopLine(brush, line);
  for (let i = 0; i < 7; i++) brush.fill(-3 + i * 0.9, -2.55 + i * 0.9, 9.8, 13, WHITE);
  brush.fill(0.1, 3.05, 15, 15.45, WHITE);
}
const sideRoad = (brush: Brush) => {
  brush.fill(-60, 60, 12.2, 20.2, '#d4d2c8');
  brush.fill(-60, 60, 13, 19.4, '#5a6675');
};

const carLength = 12.2;

export const scenes: Record<SceneId, Scene> = {
  /** A train on the far track, from left to right. The guard of its last car waves; or its driver has seen you. */
  train: {
    lane: -1.7,
    clear: [8, 17],
    solid: [-6, 7],
    gap: [7, 20],
    scenery: [{ name: 'vending', x: 5.2, z: 7.2 }],
    roll: lurch(1.9),
    look: { right: [1.8, 13, 4.4], wrong: [1.6, 13, 4.4] },
    wait: { right: 0.95, wrong: 0.95 },
    ground(brush) {
      stopLine(brush, 7.3);
      brush.fill(-60, 60, 10.2, 14.6, '#8a8378');
      brush.fill(-3.3, 3.3, 10.2, 14.6, '#4c5664');
      for (const rail of [10.7, 11.77, 13, 14.07]) brush.fill(-60, 60, rail - 0.05, rail + 0.05, '#e3e8ec');
      brush.fill(0.1, 3.05, 16.6, 17, WHITE);
    },
    things(m) {
      const { t, right, left } = m;
      const down = eased(t, 0, 0.5) * (1 - eased(left, 0.62, 0.95));
      const post = `post${t > 0 && left < 0.62 ? step(t + left, 4) : 0}` as SpriteName;
      const things: Placed[] = [
        { name: post, x: -4.1, z: 9.2, barrier: { down, way: 1 } },
        { name: post, x: 4.1, z: 15.6, barrier: { down, way: -1 } },
      ];
      if (t <= 0.35 || left >= 0.95) return things;
      // The middle of the car at the front.
      const front = right
        ? -46 + (3 * carLength - 3.4 + 46) * slowing(t, 0.35, 3.6)
        : -46 + (-3.6 + 46) * slowing(t, 0.35, 1.25);
      const away = left ** 2 * 130;
      for (let car = 0; car < 4; car++)
        things.push({
          name: car === 0 ? 'trainDriver' : car === 3 ? 'trainGuard' : 'train',
          x: front + away - car * carLength, z: 13,
        });
      const face = front - (right ? 3 * carLength : 0) + 5.2;
      return [...things, ...over(m, right ? 3.3 : 1.2, face, 12.9, 3.7)];
    },
  },

  /** A cyclist who crosses from the left, on the left half of the side road. */
  cyclist: {
    lane: -1.7,
    clear: [11.5, 21],
    solid: [-6, 11.6],
    gap: [11.6, 20],
    scenery: [{ name: 'mirror', x: 4.4, z: 20.6 }],
    roll: lurch(1.6, 0, 0.6),
    veer: ({ t, right }) => (right ? 0 : -0.5 * eased(t, 0, 0.6)),
    near: 8.6,
    look: { right: [2.4, 17.4, 3.1], wrong: [-1.5, 17.4, 3.1] },
    wait: { right: 0.2, wrong: 0.8 },
    ground(brush, { t }) {
      sideRoad(brush);
      const zone = eased(t, 0, 0.5);
      if (!zone) return;
      brush.fill(-3.05, -0.1, 13 - 5 * zone, 13, 'rgba(214, 31, 60, 0.72)');
      for (let i = 0; i < 5; i++) brush.fill(-3.05, -0.1, 12.9 - i * zone, 13 - i * zone, 'rgba(255, 255, 255, 0.6)');
    },
    things(m) {
      const { t, right, left } = m;
      if (t <= 0.3) return [];
      const x = right ? -9 + 11.4 * slowing(t, 0.3, 2.2) : -9 + 7.5 * slowing(t, 0.3, 0.95) + 12 * left ** 2;
      const rest = right ? t > 2.1 : t > 0.8 && left === 0;
      const name = rest ? (right ? 'cyclistWave' : 'cyclistStop') : (`cyclist${step(t + left)}` as SpriteName);
      if (x > 12) return [];
      return [
        { name, x, z: 17.4, turn: right ? 0 : -9 * hop(t, 0.7, 1.15) },
        ...over(m, right ? 2.15 : 0.9, x + 0.3, 17.4, 2.35),
      ];
    },
    labels: ({ t, left }) => (t > 0.3 && !left ? [{ text: '5 m', x: -1.6, z: 10.2, up: 0 }] : []),
  },

  /** A schoolchild who is waiting at the crosswalk, crosses and bows; or steps out and hops back. */
  child: {
    lane: -1.7,
    clear: [8, 15],
    solid: [-14, 7.7],
    gap: [7.7, 20],
    scenery: [{ name: 'vending', x: -5.6, z: -14 }, { name: 'tree', x: -5.8, z: 17 }],
    roll: lurch(1.9, 0.05, 0.5),
    look: { right: [3.5, 11.3, 2.8], wrong: [-4.2, 11.3, 2.8] },
    wait: { right: 0.1, wrong: 0.95 },
    ground: (brush) => crosswalk(brush, 7.7),
    things(m) {
      const { t, right, left } = m;
      const signs: Placed[] = [{ name: 'crossSign', x: -4.4, z: 9.6 }, { name: 'crossSign', x: 4.4, z: 13.4 }];
      const z = 11.3;
      if (right) {
        const p = even(t, 0.25, 2.3);
        const x = -4.3 + 7.8 * p;
        return [
          { name: p >= 1 ? 'kidBow' : (`kid${p > 0 ? step(t) : 0}` as SpriteName), x, z, flip: p >= 1 },
          ...signs, ...over(m, 2.5, x, z, 2.05),
        ];
      }
      const x = -4.3 + 1.6 * eased(t, 0.05, 0.4) - 1.5 * eased(t, 0.5, 0.85) + 7.7 * even(left, 0.1, 1.3);
      const name = left ? (`kid${step(left, 9)}` as SpriteName) : t > 0.45 ? 'kidStop' : (`kid${t ? step(t, 9) : 0}` as SpriteName);
      return [{ name, x, z, up: 0.4 * hop(t, 0.5, 0.85) }, ...signs, ...over(m, 0.6, x, z, 2.05)];
    },
  },

  /** A grandmother who comes out from behind a stopped van. */
  van: {
    lane: -1.7,
    clear: [8, 15],
    solid: [-14, 8.6],
    gap: [8.6, 20],
    roll: lurch(1.5, 0, 0.5),
    // Round the van, as the wrong answer said.
    veer: ({ t, right }) => (right ? 0 : 1.9 * eased(t, 0, 0.5)),
    look: { right: [3.5, 11.3, 2.95], wrong: [0.4, 11.3, 2.95] },
    wait: { right: 0.35, wrong: 0.95 },
    ground: (brush) => crosswalk(brush, 8.6),
    things(m) {
      const { t, right, left } = m;
      const z = 11.3;
      const things: Placed[] = [{ name: 'crossSign', x: -4.4, z: 9.6 }];
      const gone = Math.max(0, left - (right ? 0.35 : 0.95));
      if (gone < 1.4) things.push({ name: 'van', x: -1.75, z: 6.4 + gone ** 2 * 42 });
      if (t <= 0) return things;
      if (right) {
        const p = even(t, 0.1, 2.5);
        const x = -2 + 5.5 * p;
        return [...things, { name: p >= 1 ? 'granThanks' : (`gran${step(t)}` as SpriteName), x, z, flip: p >= 1 },
          ...over(m, 2.7, x, z, 2.2)];
      }
      const x = -2 + 2 * eased(t, 0.1, 0.55) - 0.3 * eased(t, 0.55, 0.8) + 3.8 * even(left, 0.05, 1.35);
      things.push({ name: left || t < 0.5 ? (`gran${step(t + left, 9)}` as SpriteName) : 'granStop', x, z });
      // Her oranges roll on across the crosswalk.
      for (const [far, near, late] of [[2.5, 10.2, 0], [1.5, 10.7, 0.08], [1.95, 11.9, 0.16]] as const) {
        const p = slowing(t, 0.55 + late, 1.9 + late);
        if (p > 0 && left < 1.3)
          things.push({ name: 'mikan', x: 0.6 + (far - 0.1) * p, z: near, up: 0.35 * Math.abs(Math.cos(p * 7)) * (1 - p), turn: 0 });
      }
      return [...things, ...over(m, 0.6, x, z, 2.2)];
    },
  },

  /** A cat that crosses a narrow road without lines. */
  cat: {
    lane: -1.2,
    narrow: true,
    scenery: [{ name: 'lamp', x: -3.7, z: 13 }, { name: 'lamp', x: -3.7, z: -9 }],
    roll: lurch(1.7, 0, 0.5),
    look: { right: [-2.9, 9.2, 2.1], wrong: [0.4, 9.2, 2.1] },
    wait: { right: 0, wrong: 0.55 },
    things(m) {
      const { t, right, left } = m;
      const z = 9.2;
      if (right) {
        const p = even(t, 0.3, 1.9);
        const x = 3.6 - 6.5 * p;
        return [{ name: p >= 1 ? 'catSit' : (`cat${step(t, 9)}` as SpriteName), x, z, flip: true }, ...over(m, 2.1, x, z, 1.4)];
      }
      const x = 3.6 - 3.7 * even(t, 0.05, 0.5) + 0.5 * eased(t, 0.5, 0.85) + 4 * left ** 2 * 3;
      if (x > 5) return [];
      const name = left ? (`cat${step(left, 12)}` as SpriteName) : t > 0.5 ? 'catPuff' : (`cat${step(t, 12)}` as SpriteName);
      return [{ name, x, z, flip: !left, up: 0.55 * hop(t, 0.5, 0.85) }, ...over(m, 0.62, x, z, 1.45)];
    },
    labels: ({ t, right, left }) => (t > 0.15 && !left ? [{ text: '30 km/h', x: right ? 1 : -1, z: 0, up: 0 }] : []),
  },

  /** A delivery of noodles that comes from the right, behind a wall, on the left half of the side road. */
  noodles: {
    lane: -1.7,
    clear: [11.3, 21],
    solid: [-10, 9.6],
    gap: [9.6, 21],
    scenery: [
      { name: 'stopSign', x: -3.95, z: 9.9 },
      { name: 'wall', x: 6.5, z: 12 }, { name: 'wall', x: -6.7, z: 12 }, { name: 'wall', x: 10.7, z: 12 }, { name: 'wall', x: -10.9, z: 12 },
      { name: 'tree', x: 7.6, z: 11 },
    ],
    roll: lurch(2.6, 0, 0.75),
    look: { right: [-2.9, 14.7, 3.9], wrong: [0.4, 14.7, 3.9] },
    wait: { right: 0.1, wrong: 0.75 },
    ground(brush) {
      sideRoad(brush);
      stopLine(brush, 9.6);
      brush.fill(0.1, 3.05, 22.6, 23.05, WHITE);
    },
    things(m) {
      const { t, right, left } = m;
      if (t <= 0.3) return [];
      const z = 14.7;
      const x = right ? 11 - 13.9 * slowing(t, 0.3, 2.3) : 11 - 10.6 * slowing(t, 0.3, 1.05) - 16 * left ** 2;
      if (x < -9) return [];
      const name = left || (right ? t < 2.2 : t < 0.8) ? 'scooterRide' : right ? 'scooterWave' : 'scooterStop';
      const things: Placed[] = [{ name, x, z, flip: true, turn: right ? 0 : 10 * hop(t, 0.8, 1.25) }];
      // One bowl leaves the tray, and lands on it again.
      if (!right && t > 0.9 && t < 1.7)
        things.push({ name: 'bowl', x: x + 0.55, z: z - 0.05, up: 1.5 + 1.5 * hop(t, 0.9, 1.7), turn: 360 * even(t, 0.9, 1.7) });
      return [...things, ...over(m, right ? 2.3 : 0.95, x - 0.2, z, 2.15)];
    },
  },

  /** An ambulance from behind. It passes on the right and says thank you; or it stays stuck in the mirror. */
  ambulance: {
    lane: -1.7,
    veer: ({ t, right, left }) => -0.65 * (right ? eased(t, 0, 0.6) : eased(left, 0, 0.4)),
    wait: { right: 0.3, wrong: 0.95 },
    mirror({ t, right, left }) {
      if (right) return t < 0.8 ? 20 - 18 * eased(t, 0, 0.8) : null;
      return left < 0.5 ? 20 - 15.4 * slowing(t, 0, 0.9) - 3 * eased(left, 0, 0.5) : null;
    },
    things(m) {
      const { t, right, left } = m;
      const flash = `ambulance${step(t + left, 5)}` as SpriteName;
      // It passes over the centre line, as it may, and goes back to the left.
      if (right && t > 0.75)
        return [
          { name: flash, x: 0.75 - 2 * eased(t, 1.7, 3), z: 2.3 + 12.2 * slowing(t, 0.75, 3) + left ** 2 * 60 },
          ...over(m, 2.7, -1.25, 14.4, 2.75),
        ];
      if (!right && left > 0.5)
        return [{ name: flash, x: 0.75 - 2 * eased(left, 0.9, 1.6), z: 2.3 + 30 * (left - 0.5) + 30 * (left - 0.5) ** 2 }];
      return [];
    },
    glow: ({ t, right, left }) => (right || left > 0.5 ? 0 : eased(t, 0.1, 0.6) * (t < restTime - 0.4 ? 0.65 + 0.35 * Math.cos(t * 12) : 1)),
  },

  /** A puddle, and a man in a new suit beside it. */
  puddle: {
    lane: -1.7,
    roll: ({ t, right }) => (right ? 1.3 * eased(t, 0.1, 1.9) : 2.6 * slowing(t, 0, 0.5)),
    look: { right: [-4.25, 10.7, 3.1], wrong: [-4.25, 10.7, 3.1] },
    wait: { right: 0, wrong: 0.2 },
    ground(brush, { t, right }) {
      // Uneven, as puddles are, with the sky in it.
      brush.oval(-2.3, 9.2, 1.5, 2.9, '#7fb6d6');
      brush.oval(-2.0, 10.3, 1.0, 2.0, '#7fb6d6');
      brush.oval(-2.25, 9.4, 1.1, 2.1, '#a9d5ec');
      brush.oval(-2.0, 10.35, 0.66, 1.4, '#a9d5ec');
      brush.oval(-2.45, 9.0, 0.36, 0.8, '#e4f4fb');
      brush.oval(-1.2, 11.4, 0.5, 0.8, '#7fb6d6');
      // What the wheels threw up has come down all over the pavement.
      if (!right && t > 0.7) brush.oval(-4.2, 10.4, 1.5, 3, 'rgba(120, 178, 210, 0.55)');
    },
    things(m) {
      const { t, right } = m;
      const [x, z] = [-4.25, 10.7];
      if (right) return [{ name: t > 1.6 ? 'suitBow' : 'suit', x, z }, ...over(m, 1.75, x, z, 2.35)];
      const things: Placed[] = [{ name: t > 0.5 ? 'suitWet' : 'suit', x, z }, ...over(m, 1.15, x, z, 2.35)];
      if (t > 0.18 && t < 1.15)
        things.push({
          name: 'splash', x: -3.5 - 0.5 * even(t, 0.18, 1.1), z: 9.9, size: 0.35 + 0.95 * slowing(t, 0.18, 0.6),
          alpha: 1 - eased(t, 0.75, 1.15),
        });
      return things;
    },
    wet: ({ t, right, left }) => (right ? 0 : eased(t, 0.25, 0.45) * (1 - eased(left, 0, 0.3))),
  },
};
