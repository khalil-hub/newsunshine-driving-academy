import type { MockQuestion } from '../topics.ts';

export const speed: MockQuestion[] = [
  {
    id: 'speed-centre-line',
    topic: 'speed',
    answer: true,
    basis: [{ source: 'order', article: '11' }],
    statement: {
      en: 'You are driving a car, towing nothing, on an ordinary road with a centre line. No sign or marking shows a speed limit. You may drive at up to 60 km/h if conditions are safe.',
      ja: '何も牽引していない乗用車で、中央線のある一般\u2060道路を走っています。最高速度を示す標識や標示はありません。安全な状況で\u2060あれば、時速\u206060キロまで出すことができます。',
    },
    explanation: {
      en: 'Without a posted limit, a centre line or marked lanes make the limit for cars 60 km/h. On an ordinary road with neither of these, and nothing separating the two directions, it is 30 km/h.',
      ja: '最高速度の指定がない一般\u2060道路では、中央線か車両通行帯があれば、自動車の最高速度は時速\u206060キロです。どちらもなく、往復の方\u2060向が分離されてもいない道路では、時速\u206030キロです。',
    },
  },
  {
    id: 'speed-median',
    topic: 'speed',
    answer: false,
    basis: [{ source: 'order', article: '11' }],
    statement: {
      en: 'An ordinary road has no centre line, no lane markings and no posted speed limit, but a central barrier separates the two directions. The speed limit for cars there is 30 km/h.',
      ja: '中央線も車線の標示も最高速度の指定も\u2060ない一般\u2060道路ですが、往復の方\u2060向が中央の柵で分離されています。この道路での自動車の最高速度は、時速\u206030キロです。',
    },
    explanation: {
      en: 'The limit there is 60 km/h. The 30 km/h limit that began on 1 September 2026 is for ordinary roads with no centre line, no marked lanes and nothing separating the two directions.',
      ja: 'この道路では時速\u206060キロです。2026年9月\u20601日に始まった時速\u206030キロの最高速度は、中央線も車両通行帯もなく、往復の方\u2060向が分離されてもいない一般\u2060道路の\u2060ものです。',
    },
  },
  {
    id: 'speed-sign-first',
    topic: 'speed',
    answer: false,
    basis: [
      { source: 'act', article: '22', paragraph: 1 },
      { source: 'order', article: '11' },
    ],
    statement: {
      en: 'You are driving a car on a road with no centre line. A sign sets a speed limit of 40 km/h. You must still keep to 30 km/h, because that is the limit on any road without a centre line.',
      ja: '中央線のない道路を乗用車で走っています。標識で、最高速度が時速\u206040キロに指定されています。それでも、中央線がないので、時速\u206030キロ以下で走ら\u200bなければなりません。',
    },
    explanation: {
      en: 'A posted limit comes first, so the limit here is 40 km/h. The general limits apply only where no sign or marking sets one. Go slower where the road is narrow or people are walking.',
      ja: '標識による指定が優先するので、この道路の最高速度は時速\u206040キロです。法令で決められた一般の最高速度は、標識や標示による指定がない道路の\u2060ものです。道が狭い場所や人が歩いている場所では、さらに速度を落とします。',
    },
  },
  {
    id: 'speed-moped',
    topic: 'speed',
    answer: true,
    basis: [
      { source: 'order', article: '11' },
      { source: 'signs', article: 'table-1', item: '323' },
    ],
    statement: {
      en: 'You are riding a moped (原付) on an ordinary road where the speed limit sign shows 50. You must not go faster than 30 km/h.',
      ja: '最高速度50キロの標識がある一般\u2060道路を、原動機付\u2060自転車で走っています。この場合、時速\u206030キロを超える速度を出してはいけません。',
    },
    explanation: {
      en: 'The limit for mopeds is 30 km/h, and a sign showing a higher number does not raise it. If a sign shows a number below 30, that lower limit applies to mopeds too.',
      ja: '原動機付自転車の最高速度は時速\u206030キロで、それより高い数字の標識があっても変わりません。30より低い数字の標識があれば、その速度が原動機付\u2060自転車の最高速度になります。',
    },
  },
  {
    id: 'speed-overtaking',
    topic: 'speed',
    answer: false,
    basis: [{ source: 'act', article: '22', paragraph: 1 }],
    statement: {
      en: 'The speed limit is 50 km/h, and you are overtaking a slower car. You may go over the limit for the few seconds that you need to get past.',
      ja: '最高速度が時速\u206050キロの道路で、遅い車を追い越しています。追い\u2060越しを終えるまでの数秒間で\u2060あれば、最高速度を超えてもかまいません。',
    },
    explanation: {
      en: 'The limit applies while overtaking too. If you cannot get past safely without breaking it, stay behind.',
      ja: '最高速度は、追い越しの間も守ら\u200bなければなりません。最高速度を超えなければ安全に追い越せない\u2060ときは、追い越さずに後ろを走ります。',
    },
  },
  {
    id: 'speed-expressway',
    topic: 'speed',
    answer: true,
    basis: [{ source: 'order', article: '27', paragraph: 1 }],
    statement: {
      en: 'On the main lanes of a national expressway (高速自動車国道), the two directions are separated and no speed limit is posted. The limit for an ordinary passenger car towing nothing is 100 km/h.',
      ja: '往復の方向が分離された高速自動車国道の本線車道で、最高速度の指定がない区間を走っています。何も牽引していない普通乗用車の最高速度は、時速\u2060100キロです。',
    },
    explanation: {
      en: 'Many sections have signs that set a different limit, and then the sign applies. Large trucks and vehicles with trailers have lower general limits.',
      ja: '標識などで別の最高速度が指定されている区間も多く、その場合は指定に従います。大型トラックやトレーラーなどの最高速度は、これより低く決められています。',
    },
  },
  {
    id: 'speed-motor-road',
    topic: 'speed',
    answer: false,
    basis: [{ source: 'order', article: '11' }],
    statement: {
      en: 'A road is for motor vehicles only (自動車専用道路), but it is not a national expressway (高速自動車国道). No speed limit is posted. The limit for cars there is 100 km/h.',
      ja: '高速自動車国道ではない自動車専用道路を走っています。最高速度の指定はありません。この道路での乗用車の最高速度は、時速\u2060100キロです。',
    },
    explanation: {
      en: 'Without a posted limit, the limit for cars on such a road is 60 km/h. It may look like an expressway, so check the signs when you join it.',
      ja: '最高速度の指定がなければ、このような道路での自動車の最高速度は時速\u206060キロです。高速自動車国道と見分けにくいことがあるので、入る\u2060ときに標識を確かめます。',
    },
  },
  {
    id: 'speed-following',
    topic: 'speed',
    answer: true,
    basis: [{ source: 'act', article: '26' }],
    statement: {
      en: 'When you follow another car, you must leave enough distance to avoid hitting it even if it stops suddenly.',
      ja: 'ほかの車の後ろを走る\u2060ときは、その車が急に止まっても追突しないだけの距離を空けておか\u200bなければなりません。',
    },
    explanation: {
      en: 'The distance you need grows with your speed. Leave more on wet or icy roads, when you are tired and when your car is heavily loaded.',
      ja: '必要な車間距離は、速度が高い\u2060ほど長くなります。路面がぬれている\u2060ときや凍っている\u2060とき、疲れている\u2060とき、重い荷物を積んでいる\u2060ときは、さらに長く空けます。',
    },
  },
  {
    id: 'speed-wet-worn-tyres',
    topic: 'speed',
    answer: true,
    basis: [{ source: 'guide', article: '5-4', paragraph: 2 }],
    statement: {
      en: 'On a wet road with worn tyres, a car can need about twice the distance to stop that it needs on a dry road with good tyres.',
      ja: '雨でぬれた道路をすり減ったタイヤで走ると、止まるまでの距離が、乾いた道路を状態のよいタイヤで走る場合の2倍くらいになることがあります。',
    },
    explanation: {
      en: 'Worn tyres grip a wet road poorly. In rain, drive more slowly and leave a longer gap, and replace tyres before they wear out.',
      ja: 'すり減ったタイヤは、ぬれた路面で滑りやすくなります。雨の日は速度を落と\u2060して車間距離を長く取り、タイヤはすり減る前に交換します。',
    },
  },
  {
    id: 'speed-double',
    topic: 'speed',
    answer: false,
    basis: [{ source: 'guide', article: '4-5', paragraph: 2 }],
    statement: {
      en: 'The braking distance is how far a car travels from the moment its brakes start to work. On the same road, if you double your speed, this distance also becomes about twice as long.',
      ja: '制動距離とは、ブレーキが効き始めてから車が止まるまでに進む距離のことです。同じ道路で速度が2倍になれば、制動距離も約\u20602倍になります。',
    },
    explanation: {
      en: 'It becomes about four times as long, because it grows with the square of the speed. On top of that comes the distance you travel before the brakes start to work.',
      ja: '制動距離は速度の2乗に比例するので、約4倍になります。実際に止まるまでには、ブレーキが効き始めるまでに進む距離も加わります。',
    },
  },
  {
    id: 'speed-brake-warning',
    topic: 'speed',
    answer: false,
    basis: [{ source: 'act', article: '24' }],
    statement: {
      en: 'The road ahead of you is clear, but the car behind is following too closely. You can brake hard for a moment to warn its driver.',
      ja: '前方に危険はありませんが、後ろの車が車間距離を詰めてきます。一瞬だけ急ブレーキをかけて、後ろの運転者に注意を促すことができます。',
    },
    explanation: {
      en: 'Sudden braking is allowed only when you cannot avoid a danger in any other way. Keep a steady speed and let the other car go past when it is safe.',
      ja: '急ブレーキをかけて\u2060よいのは、危険を防ぐ\u2060ためにやむを得ない場合だけです。落ち着いて一定の速度で走り、安全な場所で先に行かせます。',
    },
  },
  {
    id: 'speed-corner',
    topic: 'speed',
    answer: true,
    basis: [{ source: 'act', article: '42' }],
    statement: {
      en: 'The road ahead turns a corner. Even without a sign telling you to go slowly, you must go slowly enough there to stop immediately.',
      ja: '前方が道路の曲がり角になっています。徐行の標識がなくても、曲がり角の付近では徐行し\u200bなければなりません。',
    },
    explanation: {
      en: 'You cannot see what is round the corner, and a car that is too fast may slide or run wide. Slow down before the corner, while the road is still straight.',
      ja: '曲がり角の先は見えにくく、速度が高いと、車が滑ったり外側に膨らんだりする\u2060おそれがあります。曲がり角に入る前の、まっすぐな部分で減速して\u2060おきます。',
    },
  },
  {
    id: 'speed-hilltop',
    topic: 'speed',
    answer: false,
    basis: [{ source: 'act', article: '42' }],
    statement: {
      en: 'You are driving uphill and are close to the top. No oncoming car is in sight. As there is no sign telling you to go slowly, you do not have to slow down below the speed limit.',
      ja: '上り坂を走っていて、頂上の近くまで来ました。対向車は見えません。徐行の標識がないので、最高速度より速度を落とす必要はありません。',
    },
    explanation: {
      en: 'Near the top of a hill, you must go slowly enough to stop immediately, with or without a sign. A stopped car or a person may be just beyond the top, where you cannot see.',
      ja: '上り坂の頂上付近では、標識があってもなくても徐行し\u200bなければなりません。頂上のすぐ先の見えない場所に、止まっている車や人がいるかもしれないからです。',
    },
  },
  {
    id: 'speed-heavy-rain',
    topic: 'speed',
    answer: true,
    basis: [{ source: 'act', article: '70' }],
    statement: {
      en: 'The speed limit is 50 km/h, but heavy rain makes it hard to see, so you must choose a speed that is safe in these conditions, even if it is far below the limit.',
      ja: '最高速度は時速\u206050キロですが、激しい雨で前がよく見えないので、最高速度より\u2060かなり遅くなっても、その状況で安全な速度を選ば\u200bなければなりません。',
    },
    explanation: {
      en: 'The limit is the most that is allowed, not a speed that is always safe. You must match your speed to the road, the traffic and the state of your car.',
      ja: '最高速度は、出してよい速度の上限で、いつでも安全な速度と\u2060いう意味ではありません。道路や交通、車の状態に合わせた速度で走る義務があります。',
    },
  },
  {
    id: 'speed-towing',
    topic: 'speed',
    answer: true,
    basis: [
      { source: 'order', article: '12', paragraph: 1 },
      { source: 'order', article: '11' },
    ],
    statement: {
      en: 'Your car is towing a broken-down car with a rope on an ordinary road with a centre line. No speed limit is posted. You must keep to a lower limit than a car that is towing nothing.',
      ja: '中央線があり、最高速度の指定がない一般\u2060道路で、故障した車を乗用車でロープを使って牽引しています。この場合の最高速度は、何も牽引していない乗用車より低くなります。',
    },
    explanation: {
      en: 'On this road, the limit is 40 km/h if the towed vehicle weighs 2,000 kg or less and yours weighs at least three times as much. Otherwise it is 30 km/h. A towed car is hard to steer and stop.',
      ja: 'この道路では、牽引される車の総重量が2,000キログラム以下で、牽引する車の総重量がその3倍以上であれば、時速\u206040キロです。それ以外は時速\u206030キロです。牽引されている車は、操作も停止も難しくなります。',
    },
  },
];
