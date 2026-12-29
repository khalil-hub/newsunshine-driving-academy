import { expect, test } from 'vitest';
import { facesFor } from '../../src/lib/fonts';

const css = `
@font-face { font-family: A; src: url(./files/latin.woff2) format(woff2); unicode-range: U+20-7E, U+A0-FF; }
@font-face { font-family: A; src: url(./files/kana.woff2) format(woff2); unicode-range: U+3042, U+3044-3046; }
@font-face { font-family: A; src: url(./files/all.woff2) format(woff2); }`;
const files = (text: string) => [...facesFor(css, text, (f) => `/x/${f}`).matchAll(/url\(\/x\/(\w+)/g)].map((m) => m[1]);

test('keeps the parts of a font that hold a character of the text, with their address', () => {
  expect(files('Left')).toEqual(['latin', 'all']);
  expect(files('あ')).toEqual(['kana', 'all']);
  expect(files('Left う')).toEqual(['latin', 'kana', 'all']);
  expect(files('漢')).toEqual(['all']);
});
