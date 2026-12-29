import type { MockQuestion } from '../topics.ts';

export const pedestrians: MockQuestion[] = [
  {
    id: 'pedestrians-approach-speed',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '38', paragraph: 1 }],
    statement: {
      en: 'You are coming to a pedestrian crossing without traffic lights. A hedge hides one end of it, so you cannot tell whether anyone is about to cross. You must go at a speed at which you can stop before the crossing.',
      ja: '信号機のない横断歩道に近づいています。横断歩道の片側が植え込みの陰になっていて、横断しようとする人がいるか\u2060どうか分からないので、横断歩道の手前で停止できるような速度で進ま\u200bなければなりません。',
    },
    explanation: {
      en: 'The only time you need not slow down is when it is clear that nobody will cross in front of you, on foot or by bicycle. If you cannot be sure, be ready to stop.',
      ja: '減速しなくてよいのは、自分の前を横断する人や自転車がいない\u2060ことが明らかな場合だけです。は\u2060っきり分からない\u2060ときは、いつでも止まれるようにして近づきます。',
    },
  },
  {
    id: 'pedestrians-nobody-at-crossing',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '38', paragraph: 1 }],
    statement: {
      en: 'A pedestrian crossing has no traffic lights and no stop sign, and no vehicle has stopped at it. You can see clearly that there is nobody on it or near it. You must still stop before the crossing, even when nobody wants to cross.',
      ja: '信号機も「止まれ」の標識も\u2060ない横断歩道に近づいています。止まっている車はなく、横断歩道にもその近くにも誰もいない\u2060ことが、は\u2060っきり見えます。このように横断する人がいなくても、横断歩道の手前で一時\u2060停止し\u200bなければなりません。',
    },
    explanation: {
      en: 'You must stop when someone is crossing or about to cross. When it is clear that nobody is, you may go on. If you have any doubt, approach slowly enough to stop.',
      ja: '一時\u2060停止が必要なのは、横断している人や横断しようと\u2060している人がいる\u2060ときです。誰もいない\u2060ことが明らかで\u2060あれば、そのまま進めます。少しでも疑いがある\u2060ときは、止まれる速度で近づきます。',
    },
  },
  {
    id: 'pedestrians-bicycle-crossing',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '38', paragraph: 1 }],
    statement: {
      en: 'You are coming to a bicycle crossing without traffic lights, and a cyclist is about to cross in front of you. You may go first, because the duty to stop protects only pedestrians.',
      ja: '信号機のない自転車横断帯に近づくと、自転車が前方を横断しようと\u2060していました。一時\u2060停止して道を譲る相手は歩行者だけなので、車が先に通ってもかまいません。',
    },
    explanation: {
      en: 'At a bicycle crossing, you must stop for a cyclist who is crossing or about to cross, just as you stop for a pedestrian at a pedestrian crossing.',
      ja: '自転車横断帯では、横断している自転車や横断しようと\u2060している自転車のために、一時\u2060停止し\u200bなければなりません。横断歩道で歩行者に道を譲るのと同じです。',
    },
  },
  {
    id: 'pedestrians-crossing-after-turn',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '38', paragraph: 1 }],
    statement: {
      en: 'You turn left on a green light. On the road you are turning into, a pedestrian is on the pedestrian crossing, walking across your path. You must stop before the crossing and let the pedestrian go first.',
      ja: '青信号で左折すると、曲がった先の横断歩道で、歩行者が自分の進路の前方を横断しています。この場合は、横断歩道の手前で一時\u2060停止し、歩行者を先に行かせ\u200bなければなりません。',
    },
    explanation: {
      en: 'A green light does not give you priority over people on the crossing. Check for bicycles too, as they can come up from behind on your left.',
      ja: '青信号でも、横断歩道を渡っている人より先に進めるわけではありません。左後ろから自転車が来る\u2060こともあるので、あわせて確認します。',
    },
  },
  {
    id: 'pedestrians-no-crossing',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '38-2' }],
    statement: {
      en: 'An intersection has no traffic lights and no pedestrian crossing. Someone is already walking across the road in front of you. This person must let you go first, because there is no crossing.',
      ja: '信号機も横断歩道もない交差点で、歩行者がすでに自分の前方を横断しています。横断歩道がないので、歩行者のほうが車に道を譲ら\u200bなければなりません。',
    },
    explanation: {
      en: 'At or near an intersection without a pedestrian crossing, you must not get in the way of someone who is crossing. Slow down or stop until the person is out of your path.',
      ja: '横断歩道のない交差点やそのすぐ近くで歩行者が横断している\u2060ときは、その通行を妨げてはいけません。歩行者が進路の前からいなくなるまで、減速するか停止して待ちます。',
    },
  },
  {
    id: 'pedestrians-passing-before-crossing',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '38', paragraph: 3 }],
    statement: {
      en: 'A road has two lanes in your direction. You are 20 metres before a pedestrian crossing without traffic lights, and a car ahead of you in the other lane is moving slowly. You can pass it if you stay in your own lane.',
      ja: '片側2車線の道路で、信号機のない横断歩道の20メートル手前まで来ました。隣の車線では、少し前を車がゆっくり走っています。自分の車線から出なければ、この車を追い\u2060抜く\u2060ことができます。',
    },
    explanation: {
      en: 'From 30 metres before such a crossing, you must not pass a moving car, even without changing lanes. It may be slowing down for someone you cannot see.',
      ja: 'このような横断歩道の手前30メートル以内では、車線を変えない場合でも、前を走る車を追い\u2060抜いてはいけません。その車は、こちらから見えない歩行者のために減速しているの\u200bかもしれません。',
    },
  },
  {
    id: 'pedestrians-yellow-cane',
    topic: 'pedestrians',
    answer: true,
    basis: [
      { source: 'act', article: '71' },
      { source: 'order', article: '8', paragraph: 1 },
    ],
    statement: {
      en: 'A blind person is walking along the road with a yellow cane. As with a white cane, you must stop, or go slowly enough to stop immediately, and not get in this person\'s way.',
      ja: '目の見えない人が、黄色いつえを持って道路を歩いています。白いつえの場合と同じように、一時\u2060停止か徐行をして、通行を妨げないようにし\u200bなければなりません。',
    },
    explanation: {
      en: 'Blind people may carry a white or a yellow cane, or go with a guide dog. They may not notice your car, so give them time and room.',
      ja: '目の見えない人が持つつえには、白い\u2060ものと黄色い\u2060ものがあります。盲導犬を連れている人もいます。車に気付いていない\u2060ことがあ\u2060る\u2060の\u2060で、時間と間隔に余裕を持ちます。',
    },
  },
  {
    id: 'pedestrians-child-alone',
    topic: 'pedestrians',
    answer: false,
    basis: [
      { source: 'act', article: '71' },
      { source: 'act', article: '54', paragraph: 2 },
    ],
    statement: {
      en: 'A child of about six is walking calmly along the side of the road without an adult. There is no sign telling you to sound your horn. You must sound it to warn the child before you pass.',
      ja: '6歳くらいの子供が、大人の付き添いなしで、道路の端を落ち着いて歩いています。警音器を鳴らすよう指示する標識はありません。横を通る前に、警音器を鳴らして子供に知らせ\u200bなければなりません。',
    },
    explanation: {
      en: 'Stop, or go slowly enough to stop immediately, so that the child can walk on safely. Without a horn sign, the horn is only for a danger that you cannot avoid otherwise, and it may startle the child.',
      ja: '一時\u2060停止か徐行をして、子供が安全に歩けるようにします。標識で指定された場所のほかで警音器を鳴らせるのは、危険を防ぐ\u2060ためにやむを得ない\u2060ときだけです。音に驚いた子供が、思わぬ動きをする\u2060こともあります。',
    },
  },
  {
    id: 'pedestrians-school-bus',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '71' }],
    statement: {
      en: 'A school bus has stopped to let children off, and its hazard lights are flashing. You may pass beside it if you go slowly enough to stop immediately and check that it is safe.',
      ja: '通学バスが、子供を降ろすために非常点滅灯をつけて止まっています。徐行して安全を確かめれば、その横を通過してもかまいません。',
    },
    explanation: {
      en: 'Unlike in some countries, the law does not order every driver to stop for a school bus. But a child may run out from in front of it or behind it, so stop if you cannot be sure that it is safe.',
      ja: '一部の国とは違い、止まっている通学バスのそばで必ず停止すると\u2060いう決まりはありません。ただし、バスの前や後ろから子供が飛び出すことがあるので、安全を確かめられない\u2060ときは停止します。',
    },
  },
  {
    id: 'pedestrians-puddle',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '71' }],
    statement: {
      en: 'People are walking beside a large puddle in the road. You must take care not to splash them when you drive through it, for example by going slowly.',
      ja: '道路に大きな水たまりがあり、そのそばを人が歩いています。水たまりを通る\u2060ときは、徐行するなどして、水をは\u2060ねて迷惑をかけないようにし\u200bなければなりません。',
    },
    explanation: {
      en: 'This is a legal duty, not only good manners. Slow down before you reach the puddle, as water flies further the faster you go.',
      ja: 'これはマナーであるだけでなく、法律で決められた義務です。速度が高い\u2060ほど水は遠くまで飛ぶので、水たまりの手前で減速して\u2060おきます。',
    },
  },
  {
    id: 'pedestrians-pavement',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '17', paragraph: 2 }],
    statement: {
      en: 'You turn left off the road into a shop\'s car park and have to drive across the pavement. You can see that nobody is on it. If you go slowly enough to stop immediately, you may cross it without stopping first.',
      ja: '道路から左折して店の駐車場に入る\u2060ため、歩道を横切ります。歩道に誰もいない\u2060ことは見えています。この場合は、徐行すれば、歩道の手前で一時\u2060停止しなくても\u200bかまいません。',
    },
    explanation: {
      en: 'Always stop just before the pavement, even if it looks empty, and do not get in the way of people on it. The same applies when you drive out of the car park.',
      ja: '誰もいないように見えても、歩道に入る直前で必ず一時\u2060停止し、歩行者の通行を妨げないようにします。駐車場から道路へ出る\u2060ときも同じです。',
    },
  },
  {
    id: 'pedestrians-side-gap',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '18', paragraph: 2 }],
    statement: {
      en: 'On a road without a pavement, you catch up with a pedestrian. There is not enough room to leave a safe gap. You can pass at 40 km/h if the pedestrian has noticed you.',
      ja: '歩道のない道路で、前を歩いている人に追いつきました。安全な間隔を空けられるだけの幅はありません。歩行者がこちらに気付いていれば、時速\u206040キロで横を通る\u2060ことができます。',
    },
    explanation: {
      en: 'Leave a safe gap when you pass a pedestrian. If you cannot, go slowly enough to stop immediately. Even a person who has seen you may stumble or step sideways.',
      ja: '歩行者の横を通る\u2060ときは、安全な間隔を空けます。空けられない\u2060ときは、徐行し\u200bなければなりません。こちらに気付いている人でも、つまず\u2060いたり、横に動いたりする\u2060ことがあります。',
    },
  },
  {
    id: 'pedestrians-safety-zone',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '71' }],
    statement: {
      en: 'People are waiting for a tram in a safety zone in the left half of the road. When you drive past the zone, you must go slowly enough to stop immediately.',
      ja: '道路の左側部分にある安全地帯で、人が路面電車を待っています。この安全地帯の横を通る\u2060ときは、徐行し\u200bなければなりません。',
    },
    explanation: {
      en: 'A safety zone is an island or a marked area for people using trams or crossing the road. Someone may step out of it, so slow down whenever people are there.',
      ja: '安全地帯は、路面電車に乗り降りする人や道路を横断する人のための、島状の施設や標示された場所です。人が車道に出てくることがあるので、歩行者がいる\u2060ときは徐行します。',
    },
  },
  {
    id: 'pedestrians-tram-stop',
    topic: 'pedestrians',
    answer: false,
    basis: [{ source: 'act', article: '31' }],
    statement: {
      en: 'You catch up with a tram that has stopped to let passengers off. There is no safety zone, and people are still getting off. You may go past on its left if you leave a gap of 1.5 metres.',
      ja: '客を降ろすために止まっている路面電車に追いつきました。安全地帯はなく、まだ人が降りています。路面電車との間を1.5メートル空ければ、その左側を通過してもかまいません。',
    },
    explanation: {
      en: 'Wait behind the tram until people have finished getting on and off, and until nobody is crossing on its left in front of you. A gap of 1.5 metres is enough only when nobody is getting on or off, and then you must still go slowly.',
      ja: '乗り降りが終わり、路面電車の左側で自分の前を横断する人がいなくなるまで、路面電車の後ろで停止して待ちます。1.5メートル以上の間隔を保って徐行で通れるのは、乗り降りする人がいない場合です。',
    },
  },
  {
    id: 'pedestrians-passing-cyclist',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '18', paragraph: 3 }],
    statement: {
      en: 'A bicycle is going the same way as you along the left of the roadway. You are about to pass on its right without changing your course, and there is not enough room between you. You must go at a speed that is safe for the size of the gap.',
      ja: '車道の左側を、自転車が自分と同じ方\u2060向に走っています。進路を変えずにその右側を通り\u2060過ぎようと\u200bしていますが、自転車との間に十分な間隔がないので、間隔に応じた安全な速度で進ま\u200bなければなりません。',
    },
    explanation: {
      en: 'This duty began on 1 April 2026. A cyclist may wobble or swerve round a hole, so slow down, and stay behind if the gap is too small to pass safely.',
      ja: 'この義務は、2026年4月\u20601日に始まりました。自転車は、ふらつ\u2060いたり、路面の穴を避けたりする\u2060ことがあります。減速し、安全に通れるだけの間隔がなければ、後ろで待ちます。',
    },
  },
  {
    id: 'pedestrians-pushing-bicycle',
    topic: 'pedestrians',
    answer: false,
    basis: [
      { source: 'act', article: '2', paragraph: 3 },
      { source: 'act', article: '38', paragraph: 1 },
    ],
    statement: {
      en: 'Someone walking and pushing an ordinary bicycle is about to cross in front of you at a pedestrian crossing without traffic lights. This person does not count as a pedestrian and must wait until you have passed.',
      ja: '信号機のない横断歩道で、普通の自転車を押して歩いている人が、自分の前方を横断しようと\u2060しています。自転車を押している人は歩行者には当たらず、車が通り過ぎるまで待た\u200bなければなりません。',
    },
    explanation: {
      en: 'Someone who walks and pushes a bicycle counts as a pedestrian. Stop before the crossing and let the person cross.',
      ja: '自転車を押して歩いている人は、歩行者と\u2060して扱われます。横断歩道の手前で一時\u2060停止し、先に横断させ\u200bなければなりません。',
    },
  },
  {
    id: 'pedestrians-still-crossing',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '38', paragraph: 1 }],
    statement: {
      en: 'You are first in line at a red light. It turns green, but an elderly person who began to cross on the pedestrians\' green light is still on the crossing and has yet to pass in front of you. You must wait, even though your light is green.',
      ja: '赤信号で、列の先頭に止まっています。信号が青に変わりましたが、横断歩道には、歩行者用の信号が青のうちに渡り\u2060始めた高齢者がまだいて、これから自分の前を通る\u2060ところです。自分の信号が青でも、この人が通り過ぎるまで待た\u200bなければなりません。',
    },
    explanation: {
      en: 'You must not get in the way of someone who is crossing in front of you. A green light lets you go on, but not while a person is in your path.',
      ja: '自分の前を横断している人の通行を妨げてはいけません。青信号は「進むことができる」\u2060と\u2060いう意味で、進路に人がいるのに進んで\u2060よいと\u2060いう意味ではありません。',
    },
  },
  {
    id: 'pedestrians-walking-side',
    topic: 'pedestrians',
    answer: true,
    basis: [{ source: 'act', article: '10', paragraph: 1 }],
    statement: {
      en: 'On a road with no pavement and no roadside strip, pedestrians normally have to keep to the right-hand edge. You can therefore meet people walking towards you on your side of the road.',
      ja: '歩道も路側帯もない道路では、歩行者は原則と\u2060して道路の右端を歩く\u2060ことになっています。このため、自分の車が走る側の道路の端を、歩行者がこちらに向かって歩いてくることがあります。',
    },
    explanation: {
      en: 'Cars keep left and pedestrians keep right, so you face each other. Where walking on the right is dangerous, people may use the left edge, so expect them on both sides.',
      ja: '車は左側、歩行者は右側を通るので、互いに向き合う形になります。右端を歩くと危険な場合などは左端を歩く\u2060ことも\u2060できるので、両側に注意します。',
    },
  },
];
