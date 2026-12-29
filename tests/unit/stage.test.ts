import { expect, test } from 'vitest';
import { cast, sprites } from '../../src/game/sprites';
import { day, hourAt, mix, testSkyAt } from '../../src/game/day';
import { movers, narrowFrom, oncoming, scenery, stops, van } from '../../src/game/stage';
import { questions } from '../../src/data/questions';

const times = Array.from({ length: 41 }, (_, i) => i / 10);
/** Where something that has this name is at each moment. */
const path = (question: number, name: RegExp) =>
  times.flatMap((t) => movers(question, t).filter((p) => name.test(p.name)).map((p) => ({ t, ...p })));

test('there is a stop, a time of day and a character for every question', () => {
  expect(stops).toHaveLength(questions.length + 2);
  expect(day).toHaveLength(stops.length);
  expect(cast).toHaveLength(questions.length);
});

test('the oncoming truck stays in its own lane, right of the centre line', () => {
  for (const t of times) expect(oncoming(t).x - sprites.kei.width / 200).toBeGreaterThan(0);
});

test('the train runs on the far track, from left to right, and only behind a closed barrier', () => {
  const cars = path(1, /^train$/);
  expect(cars.length).toBeGreaterThan(0);
  const first = cars.filter((c, i) => i === 0 || c.t !== cars[i - 1]!.t);
  first.slice(1).forEach((c, i) => expect(c.x).toBeGreaterThan(first[i]!.x));
  // The two tracks run 10.2 to 14.6 m ahead: the far half is the left one for a train going right.
  for (const { z } of cars) expect(z - stops[1]).toBeGreaterThan(12.4);
  for (const { t, x } of cars.filter((c) => Math.abs(c.x) < 9)) {
    expect(movers(1, t)[0]!.barrier!.down, `at ${t} s, x ${x}`).toBe(1);
  }
});

test('the cyclist keeps to the left half of the side road', () => {
  const rides = path(2, /^cyclist/);
  expect(rides.at(-1)!.x).toBeGreaterThan(rides[0]!.x);
  // The side road is 13 to 19.4 m ahead. Going right, its left half is the far one.
  for (const { z } of rides) expect(z - stops[2]).toBeGreaterThan(16.2);
});

test('people cross on the crosswalk, and nobody is behind the van before the answer', () => {
  for (const [question, name] of [[3, /^kid/], [4, /^gran/]] as const)
    for (const { z } of path(question, name)) {
      expect(z - stops[question]!).toBeGreaterThan(9.8);
      expect(z - stops[question]!).toBeLessThan(13);
    }
  expect(movers(4, 0).map((p) => p.name)).toEqual(['crossSign']);
  // The child of question 3 is waiting there already: the question says so.
  expect(movers(3, 0)[0]!.name).toBe('kid0');
});

test('the van stands before the crosswalk, on the left, and is gone soon after', () => {
  expect(van(0)[0]!.z - stops[4]).toBeLessThan(9.8);
  expect(van(0)[0]!.x).toBeLessThan(0);
  expect(van(1.5)).toEqual([]);
});

test('without motion every reveal still shows its hazard on the road', () => {
  const names = [/^train$/, /^cyclist/, /^kid/, /^gran/, /^cat/];
  names.forEach((name, i) => {
    const shown = movers(i + 1, 0.01, true).filter((p) => name.test(p.name));
    expect(shown.length, String(name)).toBeGreaterThan(0);
    if (i > 0) expect(Math.abs(shown[0]!.x)).toBeLessThan(3.3);
    expect(movers(i + 1, 9, true)).toEqual(movers(i + 1, 0.01, true));
  });
});

test('nothing in question 5 gives the speed away, and no scenery stands on the road', () => {
  expect(movers(5, 0).map((p) => p.name)).toEqual(['cat1']);
  expect(narrowFrom).toBeLessThan(stops[5]);
  for (const { x, name } of scenery) expect(Math.abs(x), name).toBeGreaterThan(3.3);
});

test('colours blend from one hour to the next', () => {
  expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
  expect(hourAt(6)).toEqual(day[6]);
  expect(hourAt(9)).toEqual(day[6]);
  expect(hourAt(4.5).dark).toBeCloseTo(0.425);
});

test('the sky over the mock test goes from day to night in steps too small to notice', () => {
  expect(testSkyAt(0)['--sky-0']).toBe('#1277cf');
  expect(testSkyAt(1)['--sky-0']).toBe('#0d1742');
  expect(testSkyAt(2)).toEqual(testSkyAt(1));
  const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let second = 0; second < 1800; second++)
    for (const name of ['--sky-0', '--sky-1', '--sky-2', '--sky-3']) {
      const [now, then] = [second, second + 1].map((s) => channels(testSkyAt(s / 1800)[name]!));
      now!.forEach((v, i) => expect(Math.abs(v - then![i]!)).toBeLessThanOrEqual(1));
    }
});
