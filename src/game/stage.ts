/**
 * What stands where, and who moves when. x is metres right of the centre line, z is metres ahead of the
 * start. The rules of the road that every scene keeps are checked in tests/unit/stage.test.ts.
 */
import type { SpriteName } from './sprites';

/** Where the car waits: the start, before each of the five questions, and the result. */
export const stops = [0, 46, 94, 142, 190, 238, 290] as const;
export const lastStop = stops.length - 1;

/** How far the road goes on beyond the last stop. */
export const roadEnd = stops[lastStop]! + 3;
/** From here the road is narrow and has no lines, as question 5 asks. */
export const narrowFrom = stops[5] - 20;

export type Placed = {
  name: SpriteName;
  x: number;
  z: number;
  flip?: boolean;
  /** A crossing barrier: how far down it is, 0 to 1, and which way it points. */
  barrier?: { down: number; way: 1 | -1 };
};

const smooth = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
/** 0 before a, 1 after b, eased or straight in between. */
export const eased = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const straight = (t: number, a: number, b: number) => Math.min(Math.max((t - a) / (b - a), 0), 1);

/** Houses, trees and poles. They keep clear of the crossings. */
export const scenery: readonly Placed[] = (() => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [, s1, s2, s3, s4, s5, s6] = stops;
  const between = (z: number, from: number, to: number) => z > from && z < to;
  const clear = (z: number) =>
    !between(z, s1 + 8, s1 + 17) && !between(z, s2 + 11.5, s2 + 21) && !between(z, s3 + 8, s3 + 15) &&
    !between(z, s4 + 8, s4 + 15) && z <= s6 + 3;
  const kinds: SpriteName[] = ['house1', 'house2', 'tree', 'house1', 'pine', 'tree', 'shop', 'house2'];
  const rows = [[-9.5, 0], [9.5, 3], [-19, 5], [19, 1], [-31, 2], [31, 6]] as const;
  const placed: Placed[] = [];
  for (let z = 16; z < 330; z += 9)
    for (const [side, shift] of rows) {
      const at = z + random() * 3;
      if (!clear(at) || (z > s6 && Math.abs(side) < 15)) continue;
      const name = kinds[Math.floor(random() * 8 + shift) % 8]!;
      placed.push({ name, x: side * (1 + random() * 0.12), z: at });
    }
  for (let z = 13; z < s6; z += 17) if (clear(z)) placed.push({ name: 'pole', x: -4.7, z });
  placed.push(
    { name: 'vending', x: 5.2, z: s1 + 7.2 },
    { name: 'vending', x: -5.6, z: s3 - 14 },
    { name: 'mirror', x: 4.4, z: s2 + 20.6 },
    { name: 'tree', x: -5.8, z: s3 + 17 },
    { name: 'lamp', x: -3.7, z: s5 + 13 },
    { name: 'lamp', x: -3.7, z: s5 - 9 },
    { name: 'lamp', x: -4.9, z: s6 - 6 },
  );
  return placed;
})();

/** When the still frame of each reveal is taken, for a visitor who wants no motion. */
const stillAt = 1.25;

/**
 * The movers of one question's scene. `t` is seconds since the answer: 0 before it, and long past once
 * the car has driven on. `still` gives the one frame that shows the hazard best.
 */
export function movers(question: number, t: number, still = false): Placed[] {
  const z = stops[question]!;
  if (still && t > 0) t = stillAt;
  const stride = (name: 'kid' | 'gran', moving: boolean) =>
    `${name}${moving && !still ? 1 + (Math.floor(t * 7) % 2) : 0}` as SpriteName;
  /** How far across the road, 0 to 1. The still frame has its own best place. */
  const across = (from: number, to: number, best: number) =>
    still && t > 0 ? best : straight(t, from, to);

  switch (question) {
    case 1: {
      const lit = t > 0 && t < 2.7 ? 1 + (Math.floor(t * 4) % 2) : 0;
      const down = t < 2.5 ? eased(t, 0, 0.6) : 1 - eased(t, 2.6, 3.2);
      const post = `post${lit}` as SpriteName;
      const placed: Placed[] = [
        { name: post, x: -4.1, z: z + 9.2, barrier: { down, way: 1 } },
        { name: post, x: 4.1, z: z + 15.6, barrier: { down, way: -1 } },
      ];
      // On the far track, from left to right.
      if (t > 0.45 && t < 2.6)
        for (let car = 0; car < 3; car++)
          placed.push({ name: 'train', x: -46 + (t - 0.45) * 52 - car * 12.2, z: z + 13 });
      return placed;
    }
    case 2:
      if (t <= 0.35 || t >= 3) return [];
      return [{
        name: still ? 'cyclist2' : (`cyclist${1 + (Math.floor(t * 7) % 2)}` as SpriteName),
        x: still ? -2.2 : -9 + (t - 0.35) * 7.4,
        z: z + 17.4,
      }];
    case 3: {
      const p = across(0.25, 2.3, 0.42);
      return [
        { name: p >= 1 ? 'kidBow' : stride('kid', p > 0), x: -4.3 + p * 7.8, z: z + 11.3, flip: p >= 1 },
        { name: 'crossSign', x: -4.4, z: z + 9.6 },
        { name: 'crossSign', x: 4.4, z: z + 13.4 },
      ];
    }
    case 4: {
      const p = across(0.1, 2.5, 0.62);
      const placed: Placed[] = [{ name: 'crossSign', x: -4.4, z: z + 9.6 }];
      if (p > 0) placed.push({ name: stride('gran', p < 1), x: -2 + p * 5.5, z: z + 11.3 });
      return placed;
    }
    case 5: {
      const p = across(0.3, 1.9, 0.45);
      const step = still ? 2 : 1 + (Math.floor(t * 9) % 2);
      return [{ name: p >= 1 ? 'catSit' : (`cat${step}` as SpriteName), x: 3.6 - p * 6.5, z: z + 9.2, flip: true }];
    }
    default:
      return [];
  }
}

/** The van stopped before the crosswalk of question 4. It drives off once the car does. */
export function van(leaving: number): Placed[] {
  return leaving < 1.4 ? [{ name: 'van', x: -1.75, z: stops[4] + 6.4 + leaving * leaving * 42 }] : [];
}

/** The truck that comes the other way, in its own lane, `t` seconds after the wrong side was picked. */
export const oncoming = (t: number): Placed => ({ name: 'kei', x: 1.7, z: 34 - t * 17 });
