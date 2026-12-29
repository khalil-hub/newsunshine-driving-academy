import { expect, test } from 'vitest';
import { cast, sprites } from '../../src/game/sprites';
import { day, hourAt, mix, testSkyAt } from '../../src/game/day';
import { layRoad, oncoming, roadStart, scenes } from '../../src/game/stage';
import { questions } from '../../src/data/questions';

const ids = questions.map((q) => q.id);
const road = layRoad(ids);
const times = Array.from({ length: 41 }, (_, i) => i / 10);
const movers = (id: string, t: number, still = false, leaving = 0) => scenes[id]!.movers(t, still, leaving);
/** Where something that has this name is at each moment. */
const path = (id: string, name: RegExp) =>
  times.flatMap((t) => movers(id, t).filter((p) => name.test(p.name)).map((p) => ({ t, ...p })));

test('there is a scene and a character for every question, and a time of day for every stop', () => {
  for (const id of ids) {
    expect(scenes[id], id).toBeDefined();
    expect(cast[id], id).toBeDefined();
  }
  expect(road.stops).toHaveLength(ids.length + 2);
  expect(day).toHaveLength(road.stops.length);
});

test('a road can be laid through any scenes, in any order', () => {
  for (const order of [[...ids].reverse(), ids.slice(2), [ids[4]!, ids[0]!]]) {
    const { stops, stretches, scenery } = layRoad(order);
    expect(stops).toHaveLength(order.length + 2);
    // Without a gap from behind the car to the horizon.
    expect(stretches[0]!.from).toBe(roadStart);
    expect(stretches.at(-1)!.to).toBe(Infinity);
    stretches.slice(1).forEach((s, i) => expect(s.from).toBe(stretches[i]!.to));
    order.forEach((id, i) => {
      const plain = stretches.find(({ from, to }) => from < stops[i + 1]! && stops[i + 1]! < to)!.plain;
      expect(plain, id).toBe(id === 'unmarked-road-speed-limit');
      for (const { name, z } of scenery.filter((p) => /house|tree|pine|shop|pole/.test(p.name)))
        for (const [from, to] of scenes[id]!.clear) {
          const own = scenes[id]!.props.some((p) => p.name === name && p.z + stops[i + 1]! === z);
          expect(!own && z > stops[i + 1]! + from && z < stops[i + 1]! + to, `${name} at ${z}`).toBe(false);
        }
    });
  }
  expect(() => layRoad(['no-such-scene'])).toThrow(/no-such-scene/);
});

test('the road reaches the car on the opening screen', () => {
  expect(roadStart).toBeLessThan(road.stops[0]!);
});

test('the oncoming truck stays in its own lane, right of the centre line', () => {
  for (const t of times) expect(oncoming(t).x - sprites.kei.width / 200).toBeGreaterThan(0);
});

test('the train runs on the far track, from left to right, and only behind a closed barrier', () => {
  const cars = path('railway-crossing', /^train$/);
  expect(cars.length).toBeGreaterThan(0);
  const first = cars.filter((c, i) => i === 0 || c.t !== cars[i - 1]!.t);
  first.slice(1).forEach((c, i) => expect(c.x).toBeGreaterThan(first[i]!.x));
  // The two tracks run 10.2 to 14.6 m ahead: the far half is the left one for a train going right.
  for (const { z } of cars) expect(z).toBeGreaterThan(12.4);
  for (const { t, x } of cars.filter((c) => Math.abs(c.x) < 9)) {
    expect(movers('railway-crossing', t)[0]!.barrier!.down, `at ${t} s, x ${x}`).toBe(1);
  }
});

test('the cyclist keeps to the left half of the side road', () => {
  const rides = path('stopping-near-intersection', /^cyclist/);
  expect(rides.at(-1)!.x).toBeGreaterThan(rides[0]!.x);
  // The side road is 13 to 19.4 m ahead. Going right, its left half is the far one.
  for (const { z } of rides) expect(z).toBeGreaterThan(16.2);
});

test('people cross on the crosswalk, and nobody is behind the van before the answer', () => {
  for (const [id, name] of [['pedestrian-at-crosswalk', /^kid/], ['stopped-car-at-crosswalk', /^gran/]] as const)
    for (const { z } of path(id, name)) {
      expect(z).toBeGreaterThan(9.8);
      expect(z).toBeLessThan(13);
    }
  expect(movers('stopped-car-at-crosswalk', 0).map((p) => p.name)).toEqual(['van']);
  // The child is waiting there already: the question says so.
  expect(movers('pedestrian-at-crosswalk', 0)[0]!.name).toBe('kid0');
});

test('the van stands before the crosswalk, on the left, and is gone soon after', () => {
  const van = (leaving: number) => movers('stopped-car-at-crosswalk', 0, false, leaving)[0];
  expect(van(0)!.z).toBeLessThan(9.8);
  expect(van(0)!.x).toBeLessThan(0);
  expect(van(1.5)).toBeUndefined();
});

test('without motion every reveal still shows its hazard on the road', () => {
  const names = [/^train$/, /^cyclist/, /^kid/, /^gran/, /^cat/];
  names.forEach((name, i) => {
    const shown = movers(ids[i]!, 0.01, true).filter((p) => name.test(p.name));
    expect(shown.length, String(name)).toBeGreaterThan(0);
    if (i > 0) expect(Math.abs(shown[0]!.x)).toBeLessThan(3.3);
    expect(movers(ids[i]!, 9, true)).toEqual(movers(ids[i]!, 0.01, true));
  });
});

test('nothing on the unmarked road gives the speed away, and no scenery stands on the road', () => {
  expect(movers('unmarked-road-speed-limit', 0).map((p) => p.name)).toEqual(['cat1']);
  for (const { x, name } of road.scenery) expect(Math.abs(x), name).toBeGreaterThan(3.3);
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
