import type { Locale } from '../i18n/types';

/**
 * In the Japanese text, \u2060 stops the browser from ending a line at that point, and \u200b lets it
 * do so inside a phrase that is too long for a small phone.
 */
export type Question = {
  id: string;
  answer: boolean;
  basis: Record<Locale, string>;
  statement: Record<Locale, string>;
  explanation: Record<Locale, string>;
};

export const questions: Question[] = [
  {
    id: 'railway-crossing',
    answer: false,
    basis: { en: 'Road Traffic Act Art. 33', ja: '道路交通法 第\u206033条' },
    statement: {
      en: 'At a railway crossing without a traffic light, the barrier is up and no train is in sight. You may slow down and cross without stopping.',
      ja: '信号機のない踏切で、遮断機が上がっていて列車も見えない\u2060ときは、徐行すれば一時\u2060停止せずに通過してもかまいません。',
    },
    explanation: {
      en: 'Even with the barrier up, stop just before the crossing and confirm it is safe. You may cross without stopping only where a traffic light lets you proceed.',
      ja: '遮断機が上がっていても、踏切の直前で一時\u2060停止し、安全を確認しなければなりません。一時\u2060停止せずに通過できるのは、信号機のある踏切で、信号に従って進む場合だけです。',
    },
  },
  {
    id: 'stopping-near-intersection',
    answer: false,
    basis: { en: 'Road Traffic Act Art. 44', ja: '道路交通法 第\u206044条' },
    statement: {
      en: 'You may stop briefly 3 metres from an intersection to let a passenger out.',
      ja: '同乗者を降ろすための短い時間で\u2060あれば、交差点から3メートルの場所に停車してもかまいません。',
    },
    explanation: {
      en: 'Stopping is prohibited within 5 metres of an intersection, not only parking.',
      ja: '交差点から5メートル以内の場所では、駐車だけでなく停車も禁止されています。',
    },
  },
  {
    id: 'pedestrian-at-crosswalk',
    answer: true,
    basis: { en: 'Road Traffic Act Art. 38(1)', ja: '道路交通法 第\u206038条第1項' },
    statement: {
      en: 'A pedestrian is about to cross at a crosswalk without lights. You must stop and let them cross.',
      ja: '信号機のない横断歩道で、歩行者が横断しようと\u2060しています。この\u2060ときは一時\u2060停止して、歩行者を先に横断させ\u200bなければなりません。',
    },
    explanation: {
      en: 'Pedestrians crossing or about to cross have priority.',
      ja: '横断している歩行者や、横断しようと\u2060している歩行者が優先されます。',
    },
  },
  {
    id: 'stopped-car-at-crosswalk',
    answer: false,
    basis: { en: 'Road Traffic Act Art. 38(2)', ja: '道路交通法 第\u206038条第2項' },
    statement: {
      en: 'A car is stopped just before a crosswalk without lights. You may pass beside it slowly without stopping.',
      ja: '信号機のない横断歩道の直前に、車が止まっています。この\u2060とき、徐行すれば一時\u2060停止せずにその横を通過してもかまいません。',
    },
    explanation: {
      en: 'Stop before moving ahead of it; it may be hiding a pedestrian.',
      ja: '止まっている車の前方に出る前に、一時\u2060停止し\u200bなければなりません。車の陰に歩行者がいるかもしれないからです。',
    },
  },
  {
    id: 'unmarked-road-speed-limit',
    answer: false,
    basis: {
      en: 'Road Traffic Act Enforcement Order, 2026 amendment',
      ja: '道路交通法施行令（2026年改正）',
    },
    statement: {
      en: 'On an ordinary road with no centre line, lanes, median or speed sign, the limit for cars is 60 km/h.',
      ja: '中央線、車両通行帯、中央分離帯、速度標識のいずれもない一般\u2060道路では、自動車の最高速度は時速\u206060キロです。',
    },
    explanation: {
      en: 'It has been 30 km/h since 1 September 2026.',
      ja: '2026年9月1日から、この\u2060ような道路での最高速度は時速\u206030キロになりました。',
    },
  },
];
