/**
 * What stands where, and who moves when. x is metres right of the centre line, z is metres ahead: of the
 * start for the road, of the car's stop within a scene. The rules of the road that every scene keeps are
 * checked in tests/unit/stage.test.ts.
 */
import type { SpriteName } from './sprites';

export type Placed = {
  name: SpriteName;
  x: number;
  z: number;
  flip?: boolean;
  /** A crossing barrier: how far down it is, 0 to 1, and which way it points. */
  barrier?: { down: number; way: 1 | -1 };
};

/** One question's place on the road. */
export type Scene = {
  /** Where the car waits, across the road. */
  lane: number;
  /** A narrow road without lines, from a little before this scene to the next one. */
  plain?: boolean;
  /** Where no house, tree or pole may stand, from and to. */
  clear: [number, number][];
  /** What stands there besides the houses and trees. */
  props: Placed[];
  /**
   * What moves. `t` is seconds since the answer: 0 before it, and long past once the car has driven on.
   * `still` gives the one frame that shows the hazard best, for a visitor who wants no motion.
   * `leaving` is seconds since the car drove off from here.
   */
  movers: (t: number, still: boolean, leaving: number) => Placed[];
};

const smooth = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
/** 0 before a, 1 after b, eased or straight in between. */
export const eased = (t: number, a: number, b: number) => smooth((t - a) / (b - a));
const straight = (t: number, a: number, b: number) => Math.min(Math.max((t - a) / (b - a), 0), 1);
/** The two halves of a stride, or 0 for standing. */
const step = (t: number, pace: number) => 1 + (Math.floor(t * pace) % 2);
const walker = (name: 'kid' | 'gran', t: number, moving: boolean) =>
  `${name}${moving ? step(t, 7) : 0}` as SpriteName;

/** The scenes by the id of their question. */
export const scenes: Record<string, Scene> = {
  'railway-crossing': {
    lane: -1.7,
    clear: [[8, 17]],
    props: [{ name: 'vending', x: 5.2, z: 7.2 }],
    movers(t, still) {
      if (still && t > 0) t = 1.25;
      const post = `post${t > 0 && t < 2.7 ? step(t, 4) : 0}` as SpriteName;
      const down = t < 2.5 ? eased(t, 0, 0.6) : 1 - eased(t, 2.6, 3.2);
      const placed: Placed[] = [
        { name: post, x: -4.1, z: 9.2, barrier: { down, way: 1 } },
        { name: post, x: 4.1, z: 15.6, barrier: { down, way: -1 } },
      ];
      // On the far track, from left to right.
      if (t > 0.45 && t < 2.6)
        for (let car = 0; car < 3; car++)
          placed.push({ name: 'train', x: -46 + (t - 0.45) * 52 - car * 12.2, z: 13 });
      return placed;
    },
  },
  'stopping-near-intersection': {
    lane: -1.7,
    clear: [[11.5, 21]],
    props: [{ name: 'mirror', x: 4.4, z: 20.6 }],
    movers(t, still) {
      if (still) return t > 0 ? [{ name: 'cyclist2', x: -2.2, z: 17.4 }] : [];
      if (t <= 0.35 || t >= 3) return [];
      return [{ name: `cyclist${step(t, 7)}` as SpriteName, x: -9 + (t - 0.35) * 7.4, z: 17.4 }];
    },
  },
  'pedestrian-at-crosswalk': {
    lane: -1.7,
    clear: [[8, 15]],
    props: [
      { name: 'vending', x: -5.6, z: -14 },
      { name: 'tree', x: -5.8, z: 17 },
      { name: 'crossSign', x: -4.4, z: 9.6 },
      { name: 'crossSign', x: 4.4, z: 13.4 },
    ],
    movers(t, still) {
      const p = still && t > 0 ? 0.42 : straight(t, 0.25, 2.3);
      const name = p >= 1 ? 'kidBow' : walker('kid', t, p > 0 && !still);
      return [{ name, x: -4.3 + p * 7.8, z: 11.3, flip: p >= 1 }];
    },
  },
  'stopped-car-at-crosswalk': {
    lane: -1.7,
    clear: [[8, 15]],
    props: [{ name: 'crossSign', x: -4.4, z: 9.6 }],
    movers(t, still, leaving) {
      const p = still && t > 0 ? 0.62 : straight(t, 0.1, 2.5);
      const placed: Placed[] = [];
      // The van before the crosswalk drives off once the car does.
      if (leaving < 1.4) placed.push({ name: 'van', x: -1.75, z: 6.4 + leaving * leaving * 42 });
      if (p > 0) placed.push({ name: walker('gran', t, p < 1 && !still), x: -2 + p * 5.5, z: 11.3 });
      return placed;
    },
  },
  'unmarked-road-speed-limit': {
    lane: -1.2,
    plain: true,
    clear: [],
    props: [{ name: 'lamp', x: -3.7, z: 13 }, { name: 'lamp', x: -3.7, z: -9 }],
    movers(t, still) {
      const p = still && t > 0 ? 0.45 : straight(t, 0.3, 1.9);
      const name = p >= 1 ? 'catSit' : (`cat${still ? 2 : step(t, 9)}` as SpriteName);
      return [{ name, x: 3.6 - p * 6.5, z: 9.2, flip: true }];
    },
  },
};

/** A drive through some of the scenes, one after the other. */
export type Road = ReturnType<typeof layRoad>;

/** Where the road begins: far enough behind the first stop to reach the car. */
export const roadStart = -20;

export function layRoad(ids: string[]) {
  const passed = ids.map((id) => {
    const scene = scenes[id];
    if (!scene) throw new Error(`There is no scene for "${id}"`);
    return scene;
  });
  /** Where the car waits: the start, before each question, and the result. */
  const stops = [0, ...ids.map((_, i) => 46 + i * 48), 46 + ids.length * 48 + 4];
  const last = stops.length - 1;
  const at = (i: number) => ({ scene: passed[i]!, z: stops[i + 1]! });
  /** The stretches of road, each with or without lines. */
  const stretches = [
    { from: roadStart, to: stops[1]! - 20, plain: false },
    ...passed.map((scene, i) => ({
      from: stops[i + 1]! - 20,
      to: i + 1 < last - 1 ? stops[i + 2]! - 20 : Infinity,
      plain: scene.plain === true,
    })),
  ];
  return { ids, scenes: passed, stops, last, stretches, scenery: plant(passed.map((_, i) => at(i)), stops[last]!) };
}

/** Houses, trees and poles. They keep clear of the crossings. */
function plant(places: { scene: Scene; z: number }[], end: number): Placed[] {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clear = (z: number) =>
    z <= end + 3 && !places.some((p) => p.scene.clear.some(([from, to]) => z > p.z + from && z < p.z + to));
  const kinds: SpriteName[] = ['house1', 'house2', 'tree', 'house1', 'pine', 'tree', 'shop', 'house2'];
  const rows = [[-9.5, 0], [9.5, 3], [-19, 5], [19, 1], [-31, 2], [31, 6]] as const;
  const placed: Placed[] = [];
  for (let z = 16; z < end + 40; z += 9)
    for (const [side, shift] of rows) {
      const at = z + random() * 3;
      if (!clear(at) || (z > end && Math.abs(side) < 15)) continue;
      const name = kinds[Math.floor(random() * 8 + shift) % 8]!;
      placed.push({ name, x: side * (1 + random() * 0.12), z: at });
    }
  for (let z = 13; z < end; z += 17) if (clear(z)) placed.push({ name: 'pole', x: -4.7, z });
  for (const { scene, z } of places) placed.push(...scene.props.map((p) => ({ ...p, z: z + p.z })));
  placed.push({ name: 'lamp', x: -4.9, z: end - 6 });
  return placed;
}

/** The truck that comes the other way, in its own lane, `t` seconds after the wrong side was picked. */
export const oncoming = (t: number): Placed => ({ name: 'kei', x: 1.7, z: 34 - t * 17 });
