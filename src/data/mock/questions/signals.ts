import type { MockQuestion } from '../topics.ts';

export const signals: MockQuestion[] = [
  {
    id: 'signals-green',
    topic: 'signals',
    answer: true,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'Your light is green. If no sign or marking limits the direction you may take, a car may go straight, turn left or turn right.',
      ja: '前方の信号は青です。進む方\u2060向を指定する標識や標示がなければ、自動車は、直進、左折、右折のいずれも\u2060できます。',
    },
    explanation: {
      en: 'You do not need an arrow light to turn right. Green does not give you priority, though: let oncoming traffic pass and watch for people on the crossing.',
      ja: '右折の矢印信号がなくても、青信号で右折できます。ただし、自分が優先すると\u2060いう意味ではありません。対向車を先に通し、横断歩道を渡る人に注意します。',
    },
  },
  {
    id: 'signals-yellow',
    topic: 'signals',
    answer: false,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'The light turns yellow while you still have enough room to stop safely. You must stop only if the light will turn red before you reach the stop line.',
      ja: '安全に停止できる距離がある\u2060ときに、信号が黄色に変わりました。停止し\u200bなければならない\u2060のは、停止線に着く前に赤に変わりそうな場合だけです。',
    },
    explanation: {
      en: 'Yellow means stop, not hurry. You may go past the stop line only if you were already too close to stop safely when the light changed.',
      ja: '黄色は「急いで通過する」\u2060ではなく「止まる」\u2060の信号です。停止線を越えて\u2060よいのは、黄色に変わった\u2060ときに停止線に近づいていて、安全に停止できない場合だけです。',
    },
  },
  {
    id: 'signals-red-left-turn',
    topic: 'signals',
    answer: false,
    basis: [{ source: 'order', article: '2' }],
    statement: {
      en: 'The light is red, with no arrow light and no board allowing left turns. You may turn left after stopping if the way is clear.',
      ja: '信号は赤で、矢印信号も、左折して\u2060よい\u2060ことを示す標示板もありません。一時\u2060停止して安全を確認すれば、左折してもかまいません。',
    },
    explanation: {
      en: 'Red means that you must not pass the stop line in any direction. Japan has no general rule that lets you turn on red, and people may be crossing.',
      ja: '赤信号では、どの方向へ進む場合も停止線を越えてはいけません。日本には、安全なら赤信号で曲がってよいと\u2060いう一般的な決まりはありません。横断中の歩行者がいる\u2060こともあります。',
    },
  },
  {
    id: 'signals-green-arrow',
    topic: 'signals',
    answer: true,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'The main light is red, but a green arrow pointing right is lit. In a car, you may turn right.',
      ja: '信号は赤ですが、右向きの青い矢印が点灯しています。自動車は右折してもかまいません。',
    },
    explanation: {
      en: 'A green arrow lets you go in the direction it shows, even while the main light is yellow or red. This one does not let you go straight or turn left.',
      ja: '青い矢印が点灯している\u2060ときは、黄色や赤の信号であっても、矢印の方\u2060向に進めます。右向きの矢印では、直進や左折はできません。',
    },
  },
  {
    id: 'signals-yellow-arrow',
    topic: 'signals',
    answer: false,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'The main light is red, and a yellow arrow pointing straight ahead is lit. Cars can go straight ahead with care.',
      ja: '信号は赤で、上向きの黄色い矢印が点灯しています。自動車は、注意しながら直進する\u2060ことができます。',
    },
    explanation: {
      en: 'A yellow arrow is for trams only. Cars must follow the main light and wait, because a tram may be about to move.',
      ja: '黄色い矢印は、路面電車だけに対する信号です。路面電車が動き出すことがあるので、自動車は赤信号に従って待た\u200bなければなりません。',
    },
  },
  {
    id: 'signals-flashing-yellow',
    topic: 'signals',
    answer: true,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'A flashing yellow light does not itself require you to stop. You can go on while paying attention to other traffic.',
      ja: '黄色の点滅信号は、それ自体が一時\u2060停止を義務付ける\u2060ものではなく、ほかの交通に注意しながら進むことができます。',
    },
    explanation: {
      en: 'It is a call for care, unlike a steady yellow light, which means stop. You must still stop where another rule requires it, for example for a person at a crossing.',
      ja: '注意して進むことを示す信号で、停止を求める黄色の点灯とは意味が違います。横断歩道を渡る歩行者がいる\u2060ときなど、ほかの決まりで停止が必要な場合は、止まら\u200bなければなりません。',
    },
  },
  {
    id: 'signals-flashing-red',
    topic: 'signals',
    answer: false,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'At a flashing red light, a car can go on without stopping if the driver slows down and sees no other traffic.',
      ja: '赤色の点滅信号では、自動車は、徐行してほかの交通がない\u2060ことを確かめれば、停止せずに進むことができます。',
    },
    explanation: {
      en: 'A flashing red light works like a stop sign for vehicles. Stop completely every time, at the stop line or, if there is none, just before the crossing or intersection. Then go when it is safe.',
      ja: '赤色の点滅信号では、車は「止まれ」\u2060の標識がある場所と同じように、必ず停止線で一時\u2060停止し\u200bなければなりません。停止線がなければ、横断歩道や交差点の直前で停止します。その後、安全を確認してから進みます。',
    },
  },
  {
    id: 'signals-red-during-turn',
    topic: 'signals',
    answer: true,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'You are already turning right inside an intersection when the light ahead of you turns red. In a car, you can finish the turn, but must not get in the way of vehicles that have a green light.',
      ja: '交差点の中ですでに右折を始めている\u2060ときに、信号が赤に変わりました。自動車はそのまま右折を続けられますが、青信号で進んでくる車の進行を妨げてはいけません。',
    },
    explanation: {
      en: 'A car that is already turning may clear the intersection. Vehicles that now have a green light go first, so check for them before you move.',
      ja: 'すでに右折している自動車は、そのまま進んで交差点から出る\u2060ことができます。ただし、青信号に従って進む車が優先するので、動く前に確認します。',
    },
  },
  {
    id: 'signals-where-to-stop',
    topic: 'signals',
    answer: false,
    basis: [{ source: 'order', article: '2', paragraph: 1 }],
    statement: {
      en: 'The light is red. The intersection has a pedestrian crossing on your side but no stop line. You must stop beyond the crossing, at the edge of the intersection.',
      ja: '信号は赤です。交差点の手前に横断歩道がありますが、停止線はありません。この場合は、横断歩道を越えた先の、交差点の直前で停止し\u200bなければなりません。',
    },
    explanation: {
      en: 'Without a stop line, you must stop just before the crossing. Driving onto it would put you in the way of people who are crossing.',
      ja: '停止線がない場合は、横断歩道の直前で停止し\u200bなければなりません。横断歩道に入ると、渡っている歩行者の妨げになります。',
    },
  },
  {
    id: 'signals-police-arms-level',
    topic: 'signals',
    answer: true,
    basis: [{ source: 'order', article: '4', paragraph: 1 }],
    statement: {
      en: 'A police officer directing traffic holds both arms out level to the sides. Traffic moving parallel to the arms can go, as it could at a green light.',
      ja: '交通整理をしている警察官が、両腕を横に水平に上げています。腕と平行に進む交通は、青信号の\u2060ときと同じように進むことができます。',
    },
    explanation: {
      en: 'For traffic parallel to the arms, the signal means the same as a green light. For traffic facing the officer\'s front or back, it means red.',
      ja: '腕と平行に進む交通に対しては、青信号と同じ意味です。警察官の正面や背面に向かって進む交通に対しては、赤信号と同じ意味です。',
    },
  },
  {
    id: 'signals-police-arm-raised',
    topic: 'signals',
    answer: false,
    basis: [{ source: 'order', article: '4', paragraph: 1 }],
    statement: {
      en: 'A police officer directing traffic was holding both arms out level, and now raises one arm straight up without turning. You are facing the officer\'s front. This means the same to you as a green light.',
      ja: '交通整理をしている警察官が、両腕を水平に上げていましたが、体の向きを変えずに片腕を垂直に上げました。警察官の正面に向かって進む車に対して、これは青信号と同じ意味です。',
    },
    explanation: {
      en: 'For traffic facing the officer\'s front or back, a raised arm means red, so you must wait. For traffic moving parallel to the arms when they were held out level, it means yellow.',
      ja: '警察官の正面や背面に向かって進む交通に対しては、赤信号と同じ意味なので、待た\u200bなければなりません。腕を上げる前に、水平に上げた腕と平行に進んでいた交通に対しては、黄信号と同じ意味です。',
    },
  },
  {
    id: 'signals-police-over-lights',
    topic: 'signals',
    answer: true,
    basis: [
      { source: 'act', article: '6', paragraph: 1 },
      { source: 'act', article: '7' },
    ],
    statement: {
      en: 'A police officer is directing traffic with hand signals that differ from the traffic light. You must follow the officer.',
      ja: '警察官が、信号機の信号とは異なる手信号で交通整理をしています。この場合は、警察官の手信号に従わ\u200bなければなりません。',
    },
    explanation: {
      en: 'Officers take over when the lights cannot deal with a situation, such as an accident. Their signals replace the lights, even if yours is green.',
      ja: '事故など、信号機だけでは対応できない\u2060ときに、警察官が交通整理をする\u2060ことがあります。前方の信号が青でも、警察官の手信号が優先します。',
    },
  },
  {
    id: 'signals-police-light',
    topic: 'signals',
    answer: true,
    basis: [{ source: 'order', article: '5', paragraph: 1 }],
    statement: {
      en: 'At night, a police officer directs traffic by swinging a light from side to side. For traffic moving in the directions in which the light swings, this means the same as a green light.',
      ja: '夜間に、警察官が灯火を横に振って交通整理をしています。灯火が振られている方\u2060向に進む交通に対しては、青信号と同じ意味です。',
    },
    explanation: {
      en: 'The light works like the officer\'s arms. If it swings across your path, treat it as a red light and stop.',
      ja: '灯火は、水平に上げた腕と同じ役割をします。自分の進む方\u2060向を横切るように振られている\u2060ときは、赤信号と同じなので停止します。',
    },
  },
  {
    id: 'signals-crossing-road-red',
    topic: 'signals',
    answer: false,
    basis: [
      { source: 'order', article: '2', paragraph: 1 },
      { source: 'guide', article: '1-2', paragraph: 1 },
    ],
    statement: {
      en: 'When the light for the crossing road turns red, you can start, even if the light facing you is still red.',
      ja: '交差する道路の信号が赤に変わった\u2060ときは、自分の前方の信号がまだ赤でも、発進する\u2060ことができます。',
    },
    explanation: {
      en: 'Only the light facing you counts. All directions can be red at the same time, and vehicles may still be clearing the intersection.',
      ja: '従うのは、自分の前方の信号だけです。すべての方\u2060向が同時に赤になる時間もあり、交差点から出ようと\u2060している車が残っている\u2060こともあります。',
    },
  },
  {
    id: 'signals-left-turn-board',
    topic: 'signals',
    answer: true,
    basis: [
      { source: 'order', article: '2', paragraph: 2 },
      { source: 'guide', article: '1-2', paragraph: 1 },
    ],
    statement: {
      en: 'The light is red, but a white board with a blue arrow pointing left is attached to the traffic light. You may turn left with care, without waiting for green.',
      ja: '信号は赤ですが、信号機に、白地に青い左向きの矢印の標示板が付いています。周りの交通に注意すれば、青信号を待たずに左折してもかまいません。',
    },
    explanation: {
      en: 'This board allows left turns even on yellow or red. You must not get in the way of people who are crossing. A blue rectangular sign with a white arrow is different: it marks a one-way road.',
      ja: 'この標示板があれば、黄色や赤の信号でも左折できます。ただし、横断している歩行者などの通行を妨げてはいけません。青い長方\u2060形に白い矢印の標識は一方\u2060通行を示すもので、これとは異なります。',
    },
  },
];
