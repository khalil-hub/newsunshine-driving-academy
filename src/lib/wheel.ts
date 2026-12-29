import type { Side } from './quiz';

/** How far the wheel must be turned to answer, in degrees, and how far it goes. */
export const lock = 58;
const end = 95;
/** Degrees for each pixel of a swipe across the scene. */
const perPixel = 0.8;

const within = (angle: number) => Math.max(-end, Math.min(end, angle));

/** The answer that a wheel let go at this angle gives, if it was turned far enough. */
export const sideAt = (angle: number): Side | null =>
  Math.abs(angle) < lock ? null : angle < 0 ? 'left' : 'right';

/** How far towards one side the wheel is turned, from 0 to 1, where it answers. */
export const turnedTo = (side: Side, angle: number): number =>
  Math.max(0, Math.min(1, (side === 'left' ? -angle : angle) / lock));

/** The wheel's angle when a finger that took hold at `from` is now at `to`, both in degrees around the hub. */
export const dragged = (from: number, to: number): number => within(((((to - from + 180) % 360) + 360) % 360) - 180);

export const swiped = (pixels: number): number => within(pixels * perPixel);
