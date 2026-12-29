import type { MockQuestion } from '../topics.ts';

export const lanes: MockQuestion[] = [
  {
    id: 'lanes-two-lanes',
    topic: 'lanes',
    answer: true,
    basis: [{ source: 'act', article: '20', paragraph: 1 }],
    statement: {
      en: 'A road has two marked lanes in your direction, and no sign or marking gives either lane a special use. You are going straight on, with nothing to overtake and nothing in your way. You must drive in the left lane.',
      ja: '片側2車線の道路で、車線ごとの使い方を指定する標識や標示はありません。直進していて、追い越す車も、前をふさぐ\u2060ものもありません。この場合は、左側の車線を走ら\u200bなければなりません。',
    },
    explanation: {
      en: 'The right lane is for overtaking and for preparing to turn right. Go back to the left lane when you have finished overtaking.',
      ja: '右側の車線は、追い越しをする\u2060ときや、右折の準備をする\u2060ときなどに使います。追い\u2060越しが終わったら、左側の車線に戻ります。',
    },
  },
  {
    id: 'lanes-three-lanes',
    topic: 'lanes',
    answer: true,
    basis: [
      { source: 'act', article: '20', paragraph: 1 },
      { source: 'order', article: '9' },
    ],
    statement: {
      en: 'A road has three marked lanes in your direction, and no sign or marking gives any lane a special use. You are driving a car at the speed limit, and are not overtaking or turning. The left lane is clear, but you can still use the middle lane.',
      ja: '片側3車線の道路で、車線ごとの使い方を指定する標識や標示はありません。乗用車を最高速度で運転していて、追い越しも右左折もしません。左側の車線は空いていますが、真ん中の車線を走る\u2060ことができます。',
    },
    explanation: {
      en: 'With three or more lanes, cars may use any lane except the rightmost, further to the left the more slowly they go. Leave the rightmost lane free for overtaking and for preparing to turn right.',
      ja: '片側3車線以上の道路では、自動車は、最も右側を除く車線を速度に応じて使えます。遅い車ほど左側を走ります。最も右側の車線は、追い\u2060越しや右折の準備などのために空けて\u2060おきます。',
    },
  },
  {
    id: 'lanes-bus-only',
    topic: 'lanes',
    answer: false,
    basis: [
      { source: 'act', article: '20', paragraph: 2 },
      { source: 'act', article: '20', paragraph: 3 },
      { source: 'signs', article: 'table-1', item: '327-4' },
    ],
    statement: {
      en: 'A sign with a bus and the word 専用 reserves the left lane for buses, and its hours apply now. You are going straight on in an ordinary car, and the other lanes are clear. You may use the bus lane until a bus comes up behind you.',
      ja: '左側の車線に、バスの絵と「専用」\u2060の文字の標識があり、今はその指定時間内です。乗用車で直進していて、ほかの車線は空いています。後ろからバスが近づいてくるまでは、この車線を走ってもかまいません。',
    },
    explanation: {
      en: 'Stay out of a bus-only lane during its hours, even if no bus is in sight. You may enter it to move to the left edge before a left turn, or when an obstacle leaves you no other way. The rule about leaving when a bus comes is for bus priority lanes (優先).',
      ja: 'バス専用の車線は、バスが見えなくても、指定時間内は走れません。左折のために道路の左端に寄る\u2060ときや、障害物などでやむを得ない\u2060ときは入れます。バスが近づいたら出ると\u2060いう決まりは、「優先」\u2060の車線の\u2060ものです。',
    },
  },
  {
    id: 'lanes-overtake-over-centre',
    topic: 'lanes',
    answer: true,
    basis: [{ source: 'act', article: '17', paragraph: 5 }],
    statement: {
      en: 'The left half of a two-way road is less than 6 metres wide, with a dashed white centre line. You are behind a slow car, at a place where overtaking is not prohibited. If you can see well ahead and will not hinder oncoming traffic, you may go over the centre line to overtake, but no further than you need to.',
      ja: '対面通行の道路で、左側部分の幅は6メートル未満、中央線は白の破線です。追い\u2060越しが禁止されていない場所で、遅い車の後ろを走っています。前方をよく見通せて、対向車の妨げにならなければ、必要な分だけ中央線からは\u2060み出して追い\u2060越してもかまいません。',
    },
    explanation: {
      en: 'All of these conditions must be met. Where the left half is 6 metres wide or more, you must overtake without crossing the centre. A solid yellow centre line also prohibits crossing over to overtake.',
      ja: 'はみ出して追い\u2060越せるのは、これらの条件がすべて\u2060そろう場合だけです。左側部分の幅が6メートル以上ある道路では、中央からは\u2060み出さずに追い越します。黄色い実線の中央線がある場所でも、追い\u2060越しのためには\u2060み出しては\u200bいけません。',
    },
  },
  {
    id: 'lanes-yellow-line-obstacle',
    topic: 'lanes',
    answer: true,
    basis: [
      { source: 'act', article: '17', paragraph: 5 },
      { source: 'signs', article: 'table-5', item: '102' },
    ],
    statement: {
      en: 'A broken-down truck blocks the left half of a two-way road with a solid yellow centre line. Once oncoming traffic has passed and the way is clear, you can cross the line to get round the truck, but only as far as you need to.',
      ja: '黄色い実線の中央線がある対面通行の道路で、故障したトラックが左側部分をふさい\u2060でいます。対向車を先に通して安全を確かめれば、必要な分だけ中央線からは\u2060み\u2060出\u2060し\u2060て、トラックの横を通る\u2060ことができます。',
    },
    explanation: {
      en: 'The yellow line prohibits crossing the centre to overtake moving traffic. It does not stop you from getting round something that blocks your side. Wait until you can see that nothing is coming.',
      ja: 'この黄色い線が禁止しているのは、走っている車を追い越すためのは\u2060み出しです。左側部分をふさぐ障害物を避ける\u2060ためで\u2060あれば、は\u2060み出せます。対向車が来ない\u2060ことを確かめてから進みます。',
    },
  },
  {
    id: 'lanes-overtake-on-left',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '28', paragraph: 1 }],
    statement: {
      en: 'On a road with two lanes in your direction, you are in the right lane behind a slow car that is going straight on. If the left lane is clear, you can overtake the car by moving into that lane and passing it on its left.',
      ja: '片側2車線の道路の右側の車線で、直進する遅い車の後ろを走っています。左側の車線が空いていれば、そこに移って、前の車の左側から追い越すことができます。',
    },
    explanation: {
      en: 'Overtake on the right. Drivers expect to be overtaken on that side and may move left without seeing you. You overtake a car on its left only when it has moved over to the centre or right edge to turn right.',
      ja: '追い越す\u2060ときは、前の車の右側を通ります。左側から追い越すと、気付かずに左へ寄ってきた前の車とぶつかる\u2060おそれがあります。車の左側から追い越すのは、その車が右折のために道路の中央や右端に寄っている\u2060ときだけです。',
    },
  },
  {
    id: 'lanes-overtake-turning-car',
    topic: 'lanes',
    answer: true,
    basis: [{ source: 'act', article: '28', paragraph: 2 }],
    statement: {
      en: 'The car ahead has moved to the centre of the road to turn right. If you overtake it, you must pass on its left.',
      ja: '前の車が、右折のために道路の中央に寄っています。この車を追い越すのであれば、その左側を通ら\u200bなければなりません。',
    },
    explanation: {
      en: 'This is the exception to overtaking on the right. Passing on the right would put you in the path of its turn. Watch for people and bicycles on the left.',
      ja: '右側から追い越すという原則の例外です。右側を通ると、右折する車の進路に入ってしまいます。左側では、歩行者や自転車に注意します。',
    },
  },
  {
    id: 'lanes-double-overtaking',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '29' }],
    statement: {
      en: 'The car ahead of you is about to overtake another car. If the road is wide enough, you may start to overtake both of them.',
      ja: '前の車が、その前を走る別の車を追い越そうと\u2060しています。道路の幅に余裕があれば、この2台をまとめて追い\u2060越し始めても\u200bかまいません。',
    },
    explanation: {
      en: 'Do not start to overtake a car that is itself about to overtake a car. It may move right into your path. Wait until it has finished.',
      ja: '自動車を追い越そうと\u2060している車を、さらに追い越し始めてはいけません。前の車が右に出てきて、ぶつかる\u2060おそれがあります。追い\u2060越しが終わるまで待ちます。',
    },
  },
  {
    id: 'lanes-overtake-near-intersection',
    topic: 'lanes',
    answer: true,
    basis: [{ source: 'act', article: '30' }],
    statement: {
      en: 'You are 20 metres before an intersection, behind a slow car, and your road is not a priority road. You must stay behind the car, even if you could overtake it without crossing the centre line.',
      ja: '優先\u2060道路ではない道路で、遅い車の後ろを走っていて、交差点の20メートル手前まで来ました。中央線からは\u2060み出さずに追い越せると\u2060しても、ここで前の車を追い越してはいけません。',
    },
    explanation: {
      en: 'Overtaking a car is prohibited in an intersection and within 30 metres before it, unless you are on a priority road. Your view of crossing traffic would be blocked.',
      ja: '優先\u2060道路を走っている場合を除き、交差点とその手前30メートル以内では、車を追い越してはいけません。前の車の陰になって、交差する道路の車や歩行者が見えに\u2060くくなります。',
    },
  },
  {
    id: 'lanes-tunnel',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '30' }],
    statement: {
      en: 'A straight, level tunnel has two marked traffic lanes (車両通行帯) in each direction. No sign or marking prohibits overtaking, and there is no intersection or crossing. You must not use the right lane to overtake a slower car, because overtaking is prohibited in every tunnel.',
      ja: '平らでまっすぐなトンネルの中に、片側2車線の車両通行帯があります。追い\u2060越しを禁止する標識や標示はなく、交差点や横断歩道もありません。追い\u2060越しはどのトンネルでも禁止されているので、右側の車線を使って遅い車を追い越してはいけません。',
    },
    explanation: {
      en: 'The law allows overtaking here, within the speed limit and when it is safe. The general ban on overtaking in tunnels is for those without marked traffic lanes. A tunnel with only a centre line has no such lanes, so overtaking a car is prohibited there.',
      ja: 'この場合は、安全を確かめたうえで、最高速度の範囲内で追い\u2060越せます。トンネルでの追い\u2060越しが一律に禁止されるのは、車両通行帯がない場合です。中央線があるだけのトンネルには車両通行帯がないので、車を追い越してはいけません。',
    },
  },
  {
    id: 'lanes-being-overtaken',
    topic: 'lanes',
    answer: true,
    basis: [{ source: 'act', article: '27', paragraph: 1 }],
    statement: {
      en: 'You are driving a car more slowly than the car behind you, and it starts to overtake. You must not speed up until it has finished overtaking.',
      ja: '乗用車で走っていると、自分より速い乗用車が後ろから追いつき、追い\u2060越しを始めました。相手が追い越しを終えるまで、速度を上げてはいけません。',
    },
    explanation: {
      en: 'If you speed up, the other car stays longer beside you or on the wrong side of the road. Keep a steady speed and let it move back in.',
      ja: 'こちらが速度を上げると、相手の車が横に並んだり、道路の右側には\u2060み出したりしている時間が長くなります。一定の速度で走り、相手が安全に戻れるようにします。',
    },
  },
  {
    id: 'lanes-signal-late',
    topic: 'lanes',
    answer: false,
    basis: [
      { source: 'act', article: '53', paragraph: 1 },
      { source: 'order', article: '21', paragraph: 1 },
    ],
    statement: {
      en: 'You want to change lanes and have checked that it is safe. The right time to start signalling is the moment when your car begins to move across.',
      ja: '安全を確かめて、車線を変えようと\u2060しています。合図を始める時期は、車が隣の車線に移り\u2060始めるのと同時です。',
    },
    explanation: {
      en: 'Start signalling 3 seconds before you change lanes, and keep the signal on until you have finished. For a turn at an intersection, start 30 metres before it.',
      ja: '車線を変える\u2060ときは、その3秒前に合図を始め、終わるまで続けます。交差点で右左折をする\u2060ときは、交差点の30メートル手前で合図を始めます。',
    },
  },
  {
    id: 'lanes-signal-no-priority',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '26-2', paragraph: 2 }],
    statement: {
      en: 'You have signalled to change lanes. A car in that lane is so close behind that it would have to brake suddenly. Your signal means that it must let you in.',
      ja: '車線を変えようとして、合図を出しました。移る先の車線では、すぐ後ろに車がいて、今移ると相手は急ブレーキをかける\u2060ことになります。合図をしているので、相手の車が道を譲ら\u200bなければなりません。',
    },
    explanation: {
      en: 'A signal shows what you want to do but gives you no priority. You must not change lanes if a vehicle behind would have to change its speed or direction suddenly.',
      ja: '合図は、自分がしようと\u2060している\u2060ことを伝える\u2060もので、優先になると\u2060いう意味ではありません。後ろの車が急に速度や方\u2060向を変える\u2060ことになる\u2060おそれがある\u2060ときは、車線を変えてはいけません。',
    },
  },
  {
    id: 'lanes-bus-pulling-out',
    topic: 'lanes',
    answer: true,
    basis: [{ source: 'act', article: '31-2' }],
    statement: {
      en: 'A bus has finished picking up passengers at a bus stop and signals that it is about to pull out. A car coming up behind can let it go without braking or swerving suddenly. The car must let the bus go first.',
      ja: '停留所で客を乗せ終えたバスが、発進する\u2060ために合図を出しました。後ろから来た車は、急ブレーキや急ハンドルなしで譲る\u2060ことができます。この場合、後ろの車は、バスを先に発進させ\u200bなければなりません。',
    },
    explanation: {
      en: 'Drivers behind must not get in the way of a bus that signals to leave its stop. The duty does not apply if you would have to change your speed or direction suddenly.',
      ja: '停留所から発進する合図をしたバスの進路の変更を、後ろの車は妨げてはいけません。ただし、急に速度や方\u2060向を変えなければならない場合は別です。',
    },
  },
  {
    id: 'lanes-queue',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '32' }],
    statement: {
      en: 'Cars are waiting in one line at a red light. If there is a gap near the front, you can drive past the waiting cars and move into it.',
      ja: '赤信号で、車が1列に並んで止まっています。列の前のほうに隙間があれば、止まっている車の横を通って、そこに入る\u2060ことができます。',
    },
    explanation: {
      en: 'You must not pass vehicles that are waiting at a light and cut in front of them. Join the end of the line.',
      ja: '信号などで止まっている車の横を通って、その前に割り込んではいけません。列の最後尾に並びます。',
    },
  },
  {
    id: 'lanes-u-turn',
    topic: 'lanes',
    answer: true,
    basis: [
      { source: 'act', article: '25-2', paragraph: 1 },
      { source: 'act', article: '25-2', paragraph: 2 },
    ],
    statement: {
      en: 'You are on an ordinary two-way road, away from any intersection, and no sign or marking prohibits U-turns. You can make a U-turn if you will not hinder pedestrians or other traffic.',
      ja: '交差点から離れた対面通行の一般\u2060道路で、転回を禁止する標識や標示はありません。歩行者やほかの車の通行を妨げる\u2060おそれがなければ、転回する\u2060ことができます。',
    },
    explanation: {
      en: 'U-turns are not banned everywhere, but you must not make one if it could hinder others. Signal 30 metres before the place where you turn, and check behind you.',
      ja: '転回はどこでも禁止されているわけではありませんが、ほかの交通を妨げる\u2060おそれがある\u2060ときはできません。転回する場所の30メートル手前で合図を始め、後ろの安全も確かめます。',
    },
  },
  {
    id: 'lanes-reversing',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '25-2', paragraph: 1 }],
    statement: {
      en: 'You have just gone past the side road that you wanted, and a car is coming up behind you. If your reversing lights are on, that car must stop and wait while you back up.',
      ja: '曲がるはずだった脇道を通り過ぎてしまい、後ろからは車が近づいています。後退灯がついていれば、後ろの車は、こちらが後退し終わるまで止まって待た\u200bなければなりません。',
    },
    explanation: {
      en: 'You must not reverse if it could hinder other vehicles or pedestrians. Reversing lights only show what you are doing. Drive on and find another way back.',
      ja: 'ほかの車や歩行者の通行を妨げる\u2060おそれがある\u2060ときは、後退してはいけません。後\u2060退灯は、後退する\u2060ことを知らせるだけの\u2060ものです。そのまま進んで、別の道から戻ります。',
    },
  },
  {
    id: 'lanes-merging',
    topic: 'lanes',
    answer: false,
    basis: [{ source: 'act', article: '75-6', paragraph: 1 }],
    statement: {
      en: 'You are in the acceleration lane, about to join the main lanes of an expressway. The cars already on the main lanes must slow down to let you in.',
      ja: '加速車線を走り、高速道路の本線車道に入ろうと\u2060しています。本線車道を走っている車は、速度を落と\u2060してこちらを入れ\u200bなければなりません。',
    },
    explanation: {
      en: 'The cars on the main lanes go first. Use the acceleration lane to reach their speed, signal, and move into a gap without making anyone brake suddenly.',
      ja: '本線車道を走っている車が優先します。加速車線で本線車道の車と同じくらいまで速度を上げ、合図をして、急ブレーキをかけさせずに入れる間隔を選びます。',
    },
  },
];
