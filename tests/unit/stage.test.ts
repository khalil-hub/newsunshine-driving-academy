import { expect, test } from 'vitest';
import { cast, sprites } from '../../src/game/sprites';
import { day, hourAt, mix, testSkyAt } from '../../src/game/day';
import { restTime, scenes, type Moment } from '../../src/game/scenes';
import { lastStop, oncoming, roadStart, sceneryFor, stops, stretchesOf } from '../../src/game/stage';
import { questions, sceneIds, type SceneId } from '../../src/data/questions';

const times = Array.from({ length: 81 }, (_, i) => i / 20);
/** Each scene's right and wrong answer: from the answer to the rest, and then while the car waits to leave. */
const course = (id: SceneId, right: boolean): Moment[] => [
  ...times.map((t) => ({ t, right, left: 0 })),
  ...times.map((left) => ({ t: 9, right, left: left / 4 })).filter(({ left }) => left <= scenes[id].wait[right ? 'right' : 'wrong']),
];
const path = (id: SceneId, right: boolean, name: RegExp) =>
  course(id, right).flatMap((m) => scenes[id].things(m).filter((p) => name.test(p.name)).map((p) => ({ m, ...p })));
const nameAtRest = (id: SceneId, right: boolean) =>
  scenes[id].things({ t: restTime, right, left: 0 }).map(({ name }) => name);

test('there is a stop, a time of day and a character for everything a drive meets', () => {
  expect(day).toHaveLength(stops.length);
  expect(lastStop).toBe(6);
  expect(Object.keys(cast)).toEqual([...sceneIds]);
  expect(Object.keys(scenes)).toEqual([...sceneIds]);
});

test('the oncoming truck stays in its own lane, right of the centre line', () => {
  for (const t of times) expect(oncoming(t).x - sprites.kei.width / 200).toBeGreaterThan(0);
});

test('before the answer nothing gives it away', () => {
  for (const id of sceneIds) {
    const names = scenes[id].things({ t: 0, right: true, left: 0 }).map(({ name }) => name);
    expect(names, id).toEqual({
      train: ['post0', 'post0'], cyclist: [], child: ['kid0', 'crossSign', 'crossSign'], van: ['crossSign', 'van'],
      cat: ['cat1'], noodles: [], ambulance: [], puddle: ['suit'],
    }[id]);
    expect(scenes[id].labels?.({ t: 0, right: true, left: 0 }) ?? [], id).toEqual([]);
  }
});

test('both endings are at rest in time, stay so, and differ', () => {
  for (const id of sceneIds) {
    for (const right of [true, false])
      expect(scenes[id].things({ t: 99, right, left: 0 }).map(({ x, z }) => [x, z].map((v) => +v.toFixed(2))), id)
        .toEqual(scenes[id].things({ t: restTime, right, left: 0 }).map(({ x, z }) => [x, z].map((v) => +v.toFixed(2))));
    expect(nameAtRest(id, true), id).not.toEqual(nameAtRest(id, false));
    expect(nameAtRest(id, true), id).toContain('cheer');
    if (id !== 'ambulance') expect(nameAtRest(id, false), id).toContain('alert');
  }
  expect(scenes.ambulance.mirror!({ t: restTime, right: false, left: 0 })).toBeLessThan(7);
});

test('the car touches nobody', () => {
  // Its nose is about 2 m ahead of the driver, and it is less than 1 m to each side.
  for (const id of sceneIds)
    for (const right of [true, false])
      for (const m of course(id, right)) {
        const [z, x] = [scenes[id].roll?.(m) ?? 0, scenes[id].lane + (scenes[id].veer?.(m) ?? 0)];
        for (const thing of scenes[id].things(m)) {
          const wide = (sprites[thing.name].width / 200) * 1.2;
          if (/cheer|alert|splash|crossSign|post|mikan/.test(thing.name) || Math.abs(thing.x - x) > wide + 0.9) continue;
          if (id === 'ambulance') expect(thing.z > 7 || thing.x - 1 > x + 0.9).toBe(true);
          else expect(thing.z - z, `${id} ${thing.name} ${m.t}`).toBeGreaterThan(3);
        }
      }
});

test('the car stays on the road, and left of the centre line except to pass the van', () => {
  for (const id of sceneIds)
    for (const right of [true, false])
      for (const m of course(id, right)) {
        const x = scenes[id].lane + (scenes[id].veer?.(m) ?? 0);
        expect(x - 0.75, id).toBeGreaterThan(scenes[id].narrow ? -2.7 : -3.3);
        if (id !== 'van') expect(x + 0.75, id).toBeLessThan(0);
      }
});

test('after a right answer the car waits where it is, short of every line', () => {
  for (const id of sceneIds) if (id !== 'puddle') expect(scenes[id].roll?.({ t: 9, right: true, left: 0 }) ?? 0).toBe(0);
  // It goes on past the man at a crawl: never over 5 km/h.
  const roll = scenes.puddle.roll!;
  for (const t of times) expect((roll({ t: t + 0.05, right: true, left: 0 }) - roll({ t, right: true, left: 0 })) / 0.05).toBeLessThan(1.4);
});

test('the train runs on the far track, from left to right, behind a barrier that has come down', () => {
  for (const right of [true, false]) {
    const cars = path('train', right, /^trainDriver$/);
    cars.slice(1).forEach((c, i) => expect(c.x).toBeGreaterThanOrEqual(cars[i]!.x - 1e-9));
    for (const { m, x, z } of path('train', right, /^train/)) {
      expect(z).toBeGreaterThan(12.4);
      if (Math.abs(x) < 9 && m.left < 0.62) expect(scenes.train.things(m)[0]!.barrier!.down, `at ${m.t} s`).toBe(1);
    }
  }
  // The barrier starts to open once the last car is off the road, and the car waits until it is up.
  for (const right of [true, false])
    for (const { x } of scenes.train.things({ t: 9, right, left: 0.62 }).filter(({ name }) => name.startsWith('train')))
      expect(x - 6.1).toBeGreaterThan(3.3);
  for (const right of [true, false]) {
    const left = scenes.train.wait[right ? 'right' : 'wrong'];
    const at = scenes.train.things({ t: 9, right, left });
    expect(at.filter(({ name }) => name.startsWith('train'))).toEqual([]);
    expect(at[0]!.barrier!.down).toBe(0);
  }
});

test('traffic on the side roads keeps to its left half', () => {
  // The side road is 13 to 19.4 m ahead. Going right, its left half is the far one; going left, the near one.
  for (const right of [true, false]) {
    const rides = path('cyclist', right, /^cyclist/);
    expect(rides.at(-1)!.x).toBeGreaterThan(rides[0]!.x);
    for (const { z } of rides) expect(z).toBeGreaterThan(16.2);
    const noodles = path('noodles', right, /^scooter/);
    expect(noodles.at(-1)!.x).toBeLessThan(noodles[0]!.x);
    for (const { z, flip } of noodles) {
      expect(z).toBeLessThan(16.2);
      expect(z).toBeGreaterThan(13);
      expect(flip).toBe(true);
    }
  }
});

test('people cross on the crosswalk, and the car never drives at them', () => {
  for (const [id, name] of [['child', /^kid/], ['van', /^gran/]] as const)
    for (const right of [true, false]) {
      const walk = path(id, right, name);
      for (const { z } of walk) {
        expect(z).toBeGreaterThan(9.8);
        expect(z).toBeLessThan(13);
      }
      const wait = scenes[id].wait[right ? 'right' : 'wrong'];
      const at = (left: number) => scenes[id].things({ t: 9, right, left }).find((p) => name.test(p.name))!.x;
      // Out of the car's way when it sets off, and across when it gets to the crosswalk half a second later.
      const side = scenes[id].lane + (scenes[id].veer?.({ t: 9, right, left: wait }) ?? 0) + 0.75;
      expect(at(wait)).toBeGreaterThan(side + 0.7);
      expect(at(wait + 0.45)).toBeGreaterThan(3.3);
    }
});

test('the ambulance passes on the right, and in the end always passes', () => {
  expect(path('ambulance', true, /^ambulance/).length).toBeGreaterThan(0);
  expect(scenes.ambulance.things({ t: 9, right: false, left: 0.95 })).toHaveLength(1);
});

test('no scenery stands on a road, whatever the order', () => {
  const orders: SceneId[][] = [
    ['train', 'cyclist', 'child', 'van', 'cat'], ['cat', 'noodles', 'puddle', 'ambulance', 'train'],
    ['noodles', 'cat', 'van', 'cyclist', 'puddle'],
  ];
  for (const order of orders) {
    // Without a gap from behind the car to the horizon, and with lines everywhere but on the cat's road.
    const stretches = stretchesOf(order);
    expect(stretches[0]!.from).toBe(roadStart);
    expect(stretches.at(-1)!.to).toBe(Infinity);
    stretches.slice(1).forEach((s, i) => expect(s.from).toBe(stretches[i]!.to));
    order.forEach((id, i) =>
      expect(stretches.find(({ from, to }) => from < stops[i + 1]! && stops[i + 1]! < to)!.narrow, id).toBe(id === 'cat'));
    for (const { x, z, name } of sceneryFor(order)) {
      expect(Math.abs(x), name).toBeGreaterThan(3.3);
      order.forEach((id, i) => {
        const [from, to] = scenes[id].clear ?? [0, 0];
        if (/house|shop|pole/.test(name) && from) expect(z > stops[i + 1]! + from && z < stops[i + 1]! + to, name).toBe(false);
      });
    }
  }
});

test('nobody is kept waiting: the car drives on within a second', () => {
  for (const id of sceneIds) for (const wait of Object.values(scenes[id].wait)) expect(wait, id).toBeLessThan(1);
});

test('every question stands in a scene', () => {
  for (const q of questions) expect(scenes[q.scene]).toBeDefined();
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
