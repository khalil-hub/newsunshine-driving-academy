/** The colours of the scenes. One summer day passes from the first question to the result. */

export const INK = '#12233f';
export const SKIN = '#f2c19b';
export const RED = '#c8102e';
export const BLUE = '#0b4ca3';
export const YELLOW = '#ffc91f';
export const WHITE = '#fff';

export type Hour = {
  skyTop: string;
  skyMiddle: string;
  skyLow: string;
  hillsFar: string;
  hillsNear: string;
  field: string;
  /** Multiplied over the whole scene. */
  tint: string;
  /** 0 is daylight, 1 is night. */
  dark: number;
};

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** A colour between two others, all as #rrggbb. */
export function mix(from: string, to: string, t: number): string {
  const end = channels(to);
  return '#' + channels(from)
    .map((v, i) => Math.round(v + (end[i]! - v) * t).toString(16).padStart(2, '0'))
    .join('');
}

const hour = (
  skyTop: string, skyLow: string, hillsFar: string, hillsNear: string, field: string, tint: string,
  dark: number, skyMiddle = mix(skyTop, skyLow, 0.5),
): Hour => ({ skyTop, skyMiddle, skyLow, hillsFar, hillsNear, field, tint, dark });

/** One for each stop of the car: the start, the five questions and the result. */
export const day: Hour[] = [
  hour('#1277cf', '#8fd6f7', '#6fb3c9', '#3f9a78', '#7cc36a', '#ffffff', 0),
  hour('#1277cf', '#8fd6f7', '#6fb3c9', '#3f9a78', '#7cc36a', '#ffffff', 0),
  hour('#1b8ada', '#b5e4f7', '#79b6c6', '#43996f', '#86c668', '#ffffff', 0),
  hour('#2492e6', '#fff4d8', '#8fb9cf', '#55a077', '#98cb63', '#fff9ef', 0, '#bfe8f7'),
  hour('#e8505b', '#ffc46b', '#a3678c', '#6a5a7c', '#b58f62', '#ffc9a6', 0.15),
  hour('#40307e', '#f08a78', '#5a4a88', '#3a3a70', '#5a5f86', '#b7addf', 0.7),
  hour('#0d1742', '#3a4796', '#27336f', '#1b2657', '#2c3a6b', '#7f8bd6', 1),
];

/** The scene's colours at a time between two stops, such as 1.5. */
export function hourAt(time: number): Hour {
  const i = Math.min(Math.max(Math.floor(time), 0), day.length - 1);
  const from = day[i]!;
  const to = day[Math.min(i + 1, day.length - 1)]!;
  const t = Math.min(Math.max(time - i, 0), 1);
  const between = (key: Exclude<keyof Hour, 'dark'>) => mix(from[key], to[key], t);
  return {
    skyTop: between('skyTop'),
    skyMiddle: between('skyMiddle'),
    skyLow: between('skyLow'),
    hillsFar: between('hillsFar'),
    hillsNear: between('hillsNear'),
    field: between('field'),
    tint: between('tint'),
    dark: from.dark + (to.dark - from.dark) * t,
  };
}

/** Sky top, sky low, far hills and near hills over the mock test, from its first minute to its last. */
const testSky = [
  ['#1277cf', '#8fd6f7', '#6fb3c9', '#3f9a78'],
  ['#3b8fd0', '#ffe3ae', '#9aa9bd', '#5f9470'],
  ['#e8505b', '#ffc46b', '#a3678c', '#6a5a7c'],
  ['#40307e', '#f08a78', '#5a4a88', '#3a3a70'],
  ['#0d1742', '#3a4796', '#27336f', '#1b2657'],
] as const;

/** The sky over the mock test as CSS variables, when this share of the time has passed. */
export function testSkyAt(share: number): Record<string, string> {
  const at = Math.min(Math.max(share, 0), 1) * (testSky.length - 1);
  const i = Math.min(Math.floor(at), testSky.length - 2);
  const colours = testSky[i]!.map((from, j) => mix(from, testSky[i + 1]![j]!, at - i));
  return {
    ...Object.fromEntries(colours.map((colour, j) => [`--sky-${j}`, colour])),
    '--cloud': (1 - Math.min(Math.max(share, 0), 1) * 0.8).toFixed(3),
  };
}
