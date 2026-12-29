import { expect, test } from 'vitest';
import { dragged, lock, sideAt, swiped, turnedTo } from '../../src/lib/wheel';

test('the wheel answers only when turned far enough, left for one side and right for the other', () => {
  expect([0, 57.9, -57.9].map(sideAt)).toEqual([null, null, null]);
  expect([-lock, lock].map(sideAt)).toEqual(['left', 'right']);
});

test('the ring of one button fills as the wheel turns its way, and the other stays empty', () => {
  expect(turnedTo('right', lock / 2)).toBe(0.5);
  expect(turnedTo('left', lock / 2)).toBe(0);
  expect(turnedTo('left', -90)).toBe(1);
});

test('dragging round the hub passes the seam at 180 degrees, and stops at the end', () => {
  expect(dragged(170, -170)).toBe(20);
  expect(dragged(-170, 170)).toBe(-20);
  expect(dragged(0, 120)).toBe(95);
  expect(dragged(-150, -90)).toBe(60);
});

test('a swipe turns the wheel by its length', () => {
  expect(swiped(-100)).toBe(-80);
  expect(sideAt(swiped(-80))).toBe('left');
  expect(sideAt(swiped(40))).toBeNull();
  expect(swiped(1000)).toBe(95);
});
