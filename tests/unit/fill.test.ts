import { expect, test } from 'vitest';
import { fill } from '../../src/i18n/fill';

test('fills every placeholder, wherever it stands', () => {
  expect(fill('延べ{attempts}人中{passed}人が合格', { passed: '3,041', attempts: '23,245' })).toBe(
    '延べ23,245人中3,041人が合格',
  );
  expect(fill('{n} of {total}, {n}', { n: 0, total: 5 })).toBe('0 of 5, 0');
});

test('leaves text without placeholders alone', () => {
  expect(fill('No placeholders', {})).toBe('No placeholders');
});

test('a missing value is an error, not a gap on the page', () => {
  expect(() => fill('{rate}%', {})).toThrow('rate');
});
