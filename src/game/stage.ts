/**
 * Where the car waits and what stands beside the road. x is metres right of the centre line, z is metres
 * ahead of the start. The scenes themselves are in scenes.ts.
 */
import type { SceneId } from '../data/questions';
import { scenes } from './scenes';
import type { SpriteName } from './sprites';

/** Where the car waits: the start, before each of the five questions, and the result. */
export const stops = [0, 46, 94, 142, 190, 238, 290] as const;
export const lastStop = stops.length - 1;
/** Where the road begins: far enough behind the start to reach the car. */
export const roadStart = -20;

export type Placed = {
  name: SpriteName;
  x: number;
  z: number;
  flip?: boolean;
  /** Metres above the ground, times its size, degrees round its foot, and 0 to 1. */
  up?: number;
  size?: number;
  turn?: number;
  alpha?: number;
  /** A crossing barrier: how far down it is, 0 to 1, and which way it points. */
  barrier?: { down: number; way: 1 | -1 };
};

/** The stretches of road for a drive, each with lines or, narrower, without. They leave no gap up to the horizon. */
export function stretchesOf(drive: readonly SceneId[]) {
  const from = drive.map((_, i) => stops[i + 1]! - 20);
  return [
    { from: roadStart as number, to: from[0]!, narrow: false },
    ...drive.map((id, i) => ({ from: from[i]!, to: from[i + 1] ?? Infinity, narrow: scenes[id].narrow === true })),
  ];
}

/** Houses, trees and poles for a drive. They keep clear of what crosses the road in its scenes. */
export function sceneryFor(drive: readonly SceneId[]): Placed[] {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const end = stops[lastStop]!;
  const clear = (z: number) =>
    z <= end + 3 && drive.every((id, i) => {
      const [from, to] = scenes[id].clear ?? [0, 0];
      return z <= stops[i + 1]! + from || z >= stops[i + 1]! + to;
    });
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
  placed.push({ name: 'lamp', x: -4.9, z: end - 6 });
  drive.forEach((id, i) =>
    placed.push(...(scenes[id].scenery ?? []).map((thing) => ({ ...thing, z: thing.z + stops[i + 1]! }))));
  return placed;
}

/** The truck that comes the other way, in its own lane, `t` seconds after the wrong side was picked. */
export const oncoming = (t: number): Placed => ({ name: 'kei', x: 1.7, z: 34 - t * 17 });
