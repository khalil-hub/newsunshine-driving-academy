import type { Locale } from '../i18n/types';

/** The scenes that a drive can meet. The first five make up a visitor's first drive, in this order. */
export const sceneIds = ['train', 'cyclist', 'child', 'van', 'cat', 'noodles', 'ambulance', 'puddle'] as const;
export type SceneId = (typeof sceneIds)[number];

/**
 * In the Japanese text, \u2060 stops the browser from ending a line at that point, and \u200b lets it
 * do so inside a phrase that is too long for a small phone.
 */
export type Question = {
  id: string;
  /** Where it is asked. Every scene has two questions, one true and one false. */
  scene: SceneId;
  answer: boolean;
  basis: Record<Locale, string>;
  statement: Record<Locale, string>;
  explanation: Record<Locale, string>;
};

type Words = Record<Locale, string>;
/** The two questions of one scene. What explains one explains the other. */
const pair = (
  scene: SceneId, basis: Words, explanation: Words, asked: Pick<Question, 'id' | 'answer' | 'statement'>[],
): Question[] => asked.map((q) => ({ ...q, scene, basis, explanation }));

export const questions: Question[] = [
  ...pair(
    'train',
    { en: 'Road Traffic Act Art. 33', ja: '道路交通法 第\u206033条' },
    {
      en: 'Even with the barrier up, stop just before the crossing and confirm it is safe. You may cross without stopping only where a traffic light lets you proceed.',
      ja: '遮断機が上がっていても、踏切の直前で一時\u2060停止し、安全を確認しなければなりません。一時\u2060停止せずに通過できるのは、信号機のある踏切で、信号に従って進む場合だけです。',
    },
    [
      {
        id: 'railway-crossing',
        answer: false,
        statement: {
          en: 'At a railway crossing without a traffic light, the barrier is up and no train is in sight. You may slow down and cross without stopping.',
          ja: '信号機のない踏切で、遮断機が上がっていて列車も見えない\u2060ときは、徐行すれば一時\u2060停止せずに通過してもかまいません。',
        },
      },
      {
        id: 'railway-crossing-stop',
        answer: true,
        statement: {
          en: 'At a railway crossing without a traffic light, you must stop just before it and check that it is safe, even with the barrier up.',
          ja: '信号機のない踏切では、遮断機が上がっていても、直前で一時\u2060停止して安全を確認し\u200bなければなりません。',
        },
      },
    ],
  ),
  ...pair(
    'cyclist',
    { en: 'Road Traffic Act Art. 44', ja: '道路交通法 第\u206044条' },
    {
      en: 'Stopping is prohibited within 5 metres of an intersection, not only parking.',
      ja: '交差点から5メートル以内の場所では、駐車だけでなく停車も禁止されています。',
    },
    [
      {
        id: 'stopping-near-intersection',
        answer: false,
        statement: {
          en: 'You may stop briefly 3 metres from an intersection to let a passenger out.',
          ja: '同乗者を降ろすための短い時間で\u2060あれば、交差点から3メートルの場所に停車してもかまいません。',
        },
      },
      {
        id: 'stopping-near-intersection-not',
        answer: true,
        statement: {
          en: 'You must not stop 4 metres from an intersection to let a passenger out, not even for a moment.',
          ja: '同乗者を降ろすための短い時間であっても、交差点から4メートルの場所に停車しては\u2060いけません。',
        },
      },
    ],
  ),
  ...pair(
    'child',
    { en: 'Road Traffic Act Art. 38(1)', ja: '道路交通法 第\u206038条第1項' },
    {
      en: 'Pedestrians crossing or about to cross have priority.',
      ja: '横断している歩行者や、横断しようと\u2060している歩行者が優先されます。',
    },
    [
      {
        id: 'pedestrian-at-crosswalk',
        answer: true,
        statement: {
          en: 'A pedestrian is about to cross at a crosswalk without lights. You must stop and let them cross.',
          ja: '信号機のない横断歩道で、歩行者が横断しようと\u2060しています。この\u2060ときは一時\u2060停止して、歩行者を先に横断させ\u200bなければなりません。',
        },
      },
      {
        id: 'pedestrian-at-crosswalk-first',
        answer: false,
        statement: {
          en: 'A pedestrian is about to cross at a crosswalk without lights. As long as they are still off the road, you may slow down and go first.',
          ja: '信号機のない横断歩道で、歩行者が横断しようと\u2060しています。まだ車道に出ていなければ、徐行して先に通過してもかまいません。',
        },
      },
    ],
  ),
  ...pair(
    'van',
    { en: 'Road Traffic Act Art. 38(2)', ja: '道路交通法 第\u206038条第2項' },
    {
      en: 'Stop before moving ahead of it; it may be hiding a pedestrian.',
      ja: '止まっている車の前方に出る前に、一時\u2060停止し\u200bなければなりません。車の陰に歩行者がいるかもしれないからです。',
    },
    [
      {
        id: 'stopped-car-at-crosswalk',
        answer: false,
        statement: {
          en: 'A car is stopped just before a crosswalk without lights. You may pass beside it slowly without stopping.',
          ja: '信号機のない横断歩道の直前に、車が止まっています。この\u2060とき、徐行すれば一時\u2060停止せずにその横を通過してもかまいません。',
        },
      },
      {
        id: 'stopped-car-at-crosswalk-stop',
        answer: true,
        statement: {
          en: 'A car is stopped just before a crosswalk without lights. You must stop before you move ahead of it.',
          ja: '信号機のない横断歩道の直前に、車が止まっています。その横を通って前方に出る\u2060ときは、その前に一時\u2060停止し\u200bなければなりません。',
        },
      },
    ],
  ),
  ...pair(
    'cat',
    { en: 'Road Traffic Act Enforcement Order Art. 11', ja: '道路交通法施行令 第\u206011条' },
    {
      en: 'It has been 30 km/h since 1 September 2026.',
      ja: '2026年9月1日から、この\u2060ような道路での最高速度は時速\u206030キロになりました。',
    },
    [
      {
        id: 'unmarked-road-speed-limit',
        answer: false,
        statement: {
          en: 'On an ordinary road with no centre line, lanes, median or speed sign, the limit for cars is 60 km/h.',
          ja: '中央線、車両通行帯、中央分離帯、速度標識のいずれもない一般\u2060道路では、自動車の最高速度は時速\u206060キロです。',
        },
      },
      {
        id: 'unmarked-road-speed-limit-30',
        answer: true,
        statement: {
          en: 'On an ordinary road with no centre line, lanes, median or speed sign, cars must not go faster than 30 km/h.',
          ja: '中央線、車両通行帯、中央分離帯、速度標識のいずれも\u2060ない一般\u2060道路では、自動車は時速\u206030キロを超えて走っては\u2060いけません。',
        },
      },
    ],
  ),
  ...pair(
    'noodles',
    { en: 'Road Traffic Act Art. 43', ja: '道路交通法 第\u206043条' },
    {
      en: 'Slowing down is not enough. Stop just before the stop line or, without a line, just before the intersection.',
      ja: '徐行では足りません。停止線の直前で、停止線がない\u2060ときは交差点の直前で、一時\u2060停止します。',
    },
    [
      {
        id: 'stop-sign-roll',
        answer: false,
        statement: {
          en: 'At an intersection with a stop sign and no traffic lights, you may roll through slowly if you can see that nothing is coming.',
          ja: '一時\u2060停止の標識があり、信号機のない交差点では、何も来ない\u2060ことが見えていれば、止まらずに徐行して通過してもかまいません。',
        },
      },
      {
        id: 'stop-sign-stop',
        answer: true,
        statement: {
          en: 'At an intersection with a stop sign and no traffic lights, you must come to a complete stop, even if nothing seems to be coming.',
          ja: '一時\u2060停止の標識があり、信号機のない交差点では、何も来ていない\u2060ように見えても、必ず一時\u2060停止し\u200bなければなりません。',
        },
      },
    ],
  ),
  ...pair(
    'ambulance',
    { en: 'Road Traffic Act Art. 40', ja: '道路交通法 第\u206040条' },
    {
      en: 'On a two-way road, move over to the left and give way. Near an intersection, also keep clear of it and stop.',
      ja: '対面\u2060通行の道路では、左側に寄って進路を譲ります。交差点の近くでは、交差点を避け、左側に寄って一時\u2060停止します。',
    },
    [
      {
        id: 'ambulance-behind',
        answer: true,
        statement: {
          en: 'On a two-way road, away from any intersection, an ambulance comes up behind you with siren and red light on. You must move over to the left and let it pass.',
          ja: '交差点から離れた対面\u2060通行の道路で、サイレンを鳴らし、赤色灯をつけた救急車が後ろから来ました。この\u2060ときは、道路の左側に寄って進路を譲ら\u200bなければなりません。',
        },
      },
      {
        id: 'ambulance-behind-speed',
        answer: false,
        statement: {
          en: 'On a two-way road, away from any intersection, an ambulance comes up behind you with siren and red light on. If you are driving at the speed limit, you need not make way.',
          ja: '交差点から離れた対面\u2060通行の道路で、サイレンを鳴らし、赤色灯をつけた救急車が後ろから来ました。制限速度で走っていれば、進路を譲る必要は\u2060ありません。',
        },
      },
    ],
  ),
  ...pair(
    'puddle',
    { en: 'Road Traffic Act Art. 71(i)', ja: '道路交通法 第\u206071条第1号' },
    {
      en: 'It is a legal duty of drivers, not only good manners. Slow down before you reach the puddle.',
      ja: 'マナーであるだけでなく、法律で決められた運転者の義務です。水たまりの手前で、十分に速度を落とします。',
    },
    [
      {
        id: 'puddle-manners',
        answer: false,
        statement: {
          en: 'Splashing someone as you drive through a puddle is bad manners, but it is not against the law.',
          ja: '水たまりを走って歩行者に水をは\u2060ねるのは、マナーの悪い\u2060ことですが、法律違反では\u2060ありません。',
        },
      },
      {
        id: 'puddle-duty',
        answer: true,
        statement: {
          en: 'When you drive through a puddle, the law requires you to take care that nobody nearby is splashed.',
          ja: '水たまりを通る\u2060ときに、近くの人に水や泥をは\u2060ねないようにする\u2060ことは、法律で決められた義務です。',
        },
      },
    ],
  ),
];
