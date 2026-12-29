import type { MockQuestion } from '../topics.ts';

export const special: MockQuestion[] = [
  {
    id: 'special-railway-queue',
    topic: 'special',
    answer: false,
    basis: [{ source: 'act', article: '50', paragraph: 2 }],
    statement: {
      en: 'You have stopped before a railway crossing. The barrier is up and no train is in sight, but the queue on the far side leaves no room for your car. As it is safe for now, you can move onto the crossing and wait there.',
      ja: '踏切の手前で一時\u2060停止しました。遮断機は上がっていて列車も見えませんが、踏切の先は渋滞していて、自分の車が入る余地がありません。今は安全なので、踏切の中まで進んで待つことができます。',
    },
    explanation: {
      en: 'You must not enter a railway crossing if you might have to stop on it. Wait before the crossing until there is room for your car on the far side.',
      ja: '踏切の中で止まることになる\u2060おそれがある\u2060ときは、踏切に入ってはいけません。向こう側に自分の車が入る余地ができるまで、手前で待ちます。',
    },
  },
  {
    id: 'special-railway-alarm',
    topic: 'special',
    answer: true,
    basis: [{ source: 'act', article: '33', paragraph: 2 }],
    statement: {
      en: 'A train has just passed a railway crossing. The barrier is up again, but the alarm is still sounding. You must stay out of the crossing until the alarm stops.',
      ja: '踏切を列車が通り過ぎました。遮断機は上がりましたが、警報機はまだ鳴っています。鳴りやむまで、踏切に入らずに待た\u200bなければなりません。',
    },
    explanation: {
      en: 'You must not enter while the alarm is sounding, or while the barrier is closed or closing. Another train may be coming from the other direction.',
      ja: '警報機が鳴っている間や、遮断機が閉じようと\u2060している\u2060とき、閉じている\u2060ときは、踏切に入ってはいけません。反対の方\u2060向から別の列車が来る\u2060こともあります。',
    },
  },
  {
    id: 'special-railway-breakdown',
    topic: 'special',
    answer: false,
    basis: [
      { source: 'act', article: '33', paragraph: 3 },
      { source: 'guide', article: '6-1', paragraph: 2 },
    ],
    statement: {
      en: 'Your car has broken down on a railway crossing and will not move. You must first try to push it off the tracks, before you press the emergency button.',
      ja: '踏切の中で車が故障し、動かなくなりました。非常ボタンを押す前に、まず車を押して踏切の外に出そうとし\u200bなければなりません。',
    },
    explanation: {
      en: 'Warn the railway at once with the emergency button or, if there is none, a flare. Then get the car off the crossing if there is time. If a train is coming, keep everyone away from the tracks.',
      ja: 'すぐに非常ボタンを押し、ボタンがなければ発炎筒などで列車に知らせます。車を踏切の外に出すのは、知らせたうえでのことです。列車が近づいている\u2060ときは、全員が線路から離れます。',
    },
  },
  {
    id: 'special-uphill-meeting',
    topic: 'special',
    answer: true,
    basis: [{ source: 'guide', article: '6-2', paragraph: 1 }],
    statement: {
      en: 'You are driving up a narrow hill and meet a car coming down. You cannot pass each other, there is no passing place nearby, and there is no steep drop beside the road. The car coming down should give way to you.',
      ja: '狭い坂道を上っていると、下ってくる車に出会いました。すれ違うことができず、近くに待避所はなく、道路の脇に崖もありません。この場合は、下ってくる車が、上っている自分に道を譲るべきです。',
    },
    explanation: {
      en: 'Moving off uphill is harder, so the car going down gives way. If there is a passing place nearby, even a car going up should wait in it. Do not insist if the other driver does not give way.',
      ja: '上り坂での発進は難しいため、下りの車が上りの車に道を譲ります。近くに待避所がある\u2060ときは、上りの車でも、そこに入って待ちます。相手が譲らない\u2060ときは、無理に進まないようにします。',
    },
  },
  {
    id: 'special-cliff-side',
    topic: 'special',
    answer: true,
    basis: [{ source: 'guide', article: '6-2', paragraph: 1 }],
    statement: {
      en: 'On a level mountain road, you meet a car that you cannot pass safely. Your side of the road is against the mountain, and the other car\'s side has a steep drop. The other driver should stop and let you go first.',
      ja: '平らな山道で対向車に出会いましたが、道が狭く、安全にすれ違うことができません。自分は山側に、相手の車は転落のおそれがある崖側にいます。この場合は、相手の車が一時\u2060停止して、自分に道を譲るべきです。',
    },
    explanation: {
      en: 'The car next to the drop stops and gives way, because its driver risks going over the edge when squeezing past. Go only when it has stopped, drive past slowly, and do not force it towards the edge.',
      ja: '無理にすれ違うと、崖側の車が転落する\u2060おそれがある\u2060ため、崖側の車が止まって道を譲ります。相手が止まったのを確かめてから、速度を落と\u2060して横を通り、相手を崖のほう\u2060へ寄せないようにします。',
    },
  },
  {
    id: 'special-lights-behind-car',
    topic: 'special',
    answer: false,
    basis: [
      { source: 'act', article: '52', paragraph: 2 },
      { source: 'order', article: '20' },
    ],
    statement: {
      en: 'You are driving at night with your headlights on main beam and come up close behind another car. Main beam has to be dipped only for oncoming vehicles, so you can keep it on here.',
      ja: '夜間、前照灯を上向きにして走っていて、前の車のすぐ後ろに追いつきました。前照灯を下向きにするのは対向車がいる\u2060ときだけなので、ここでは上向きのまま走る\u2060ことができます。',
    },
    explanation: {
      en: 'Dip your headlights when you drive close behind another vehicle as well as when you meet one. The light in the mirrors can dazzle the driver ahead.',
      ja: '対向車と行き違う\u2060ときだけでなく、ほかの車のすぐ後ろを走る\u2060ときも、前照灯を下向きなどに切り替えます。ミラーに映った光で、前の車の運転者がまぶしくなるからです。',
    },
  },
  {
    id: 'special-main-beam',
    topic: 'special',
    answer: true,
    basis: [{ source: 'guide', article: '6-3', paragraph: 2 }],
    statement: {
      en: 'At night, you are on a dark country road that is not an expressway. There is no other traffic near you. You can drive with your headlights on main beam.',
      ja: '夜間、郊外の暗い一般\u2060道路を走っています。近くにほかの車はいません。このような\u2060ときは、前照灯を上向きにして走る\u2060ことができます。',
    },
    explanation: {
      en: 'Main beam helps you see pedestrians and obstacles sooner, and it is recommended here. Dip it when you meet a vehicle, drive close behind one, or drive in busy town traffic.',
      ja: '上向きにすると、歩行者や障害物を早く見つける\u2060ことができるので、このような道路では上向きが勧められています。対向車と行き違う\u2060とき、ほかの車のすぐ後ろを走る\u2060とき、交通量の多い市街地では下向きにします。',
    },
  },
  {
    id: 'special-fog-in-daytime',
    topic: 'special',
    answer: true,
    basis: [
      { source: 'act', article: '52', paragraph: 1 },
      { source: 'order', article: '19' },
    ],
    statement: {
      en: 'It is the middle of the day, but thick fog on an ordinary road lets you see only 40 metres ahead. You must turn on your lights, as you would at night.',
      ja: '昼間ですが、一般\u2060道路に濃い霧がかかり、40メートル先までしか見えません。この場合は、夜間と同じようにライトをつけ\u200bなければなりません。',
    },
    explanation: {
      en: 'On ordinary roads, lights are required in daytime too in dark places such as fog or tunnels where you can see 50 metres or less. On expressways the distance is 200 metres.',
      ja: '一般\u2060道路では、霧の中やトンネルなどの暗い場所で、見通せる距離が50メートル以下の\u2060ときは、昼間でも灯火をつけます。高速道路では、この距離は200メートルです。',
    },
  },
  {
    id: 'special-minimum-speed',
    topic: 'special',
    answer: false,
    basis: [
      { source: 'act', article: '75-4' },
      { source: 'order', article: '27-3' },
    ],
    statement: {
      en: 'On the main lanes of a national expressway (高速自動車国道), the two directions are separated and no minimum speed is posted. Traffic is light and the weather is good. In the left lane, you may drive at 40 km/h.',
      ja: '上下線が分離された高速自動車国道の本線車道で、最低速度の標識や標示はありません。道路は空いていて、天気も\u2060よい日です。左側の車線で\u2060あれば、時速\u206040キロで走ってもかまいません。',
    },
    explanation: {
      en: 'The minimum speed there is 50 km/h in every lane, unless a sign or marking sets another. You may go slower only when a rule requires it or when you have to avoid danger.',
      ja: 'この場合の最低速度は、どの車線でも時速\u206050キロです。標識や標示で別の最低速度が指定されていれば、それに従います。これより遅く走れるのは、法令に従って速度を落とす場合や、危険を防ぐ\u2060ためやむを得ない場合だけです。',
    },
  },
  {
    id: 'special-missed-exit',
    topic: 'special',
    answer: true,
    basis: [{ source: 'act', article: '75-5' }],
    statement: {
      en: 'You are on the main lanes of an expressway and have just gone past your exit. There is no car behind you. You must still drive on without reversing.',
      ja: '高速道路の本線車道で、降りるは\u2060ずだった出口を通り過ぎてしまいました。後ろに車はいませんが、後退せずに先へ進ま\u200bなければなりません。',
    },
    explanation: {
      en: 'Reversing, making a U-turn and driving across the road are all prohibited on the main lanes. Leave at the next exit and find your way back from there.',
      ja: '本線車道では、後退も転回も横断も禁止されています。次の出口で降りて、そこから目的地に向かいます。',
    },
  },
  {
    id: 'special-shoulder-breakdown',
    topic: 'special',
    answer: true,
    basis: [{ source: 'act', article: '75-8', paragraph: 1 }],
    statement: {
      en: 'Your car breaks down on an expressway, and you cannot go on driving. If the shoulder is wide enough, you can stop there.',
      ja: '高速道路を走っている\u2060ときに車が故障し、走り続ける\u2060ことが\u200bできなくなりました。路肩に十分な幅があれば、そこに停車する\u2060ことができます。',
    },
    explanation: {
      en: 'Stopping on an expressway is generally prohibited, but a breakdown that leaves you no choice is an exception. Warn the traffic behind, then wait in a safe place such as behind the guard rail, not in the car.',
      ja: '高速道路での停車は原則と\u2060して禁止されていますが、故障などでやむを得ない場合は例外です。後ろの車に停止を知らせる措置をとったら、車内に残らず、ガードレールの外側などの安全な場所に避難します。',
    },
  },
  {
    id: 'special-warning-triangle',
    topic: 'special',
    answer: false,
    basis: [
      { source: 'act', article: '75-11', paragraph: 1 },
      { source: 'order', article: '27-6' },
    ],
    statement: {
      en: 'In daylight, your car breaks down on an expressway and can no longer be driven. If your hazard lights are flashing, you do not need to set up a warning triangle or similar device.',
      ja: '昼間、高速道路で車が故障し、運転できなくなりました。非常点滅表示灯をつけた場合は、停止表示板などの停止表示器材を置く必要はありません。',
    },
    explanation: {
      en: 'By day and by night, you must set up an approved warning device where drivers coming from behind can see it. Hazard lights alone are not enough. Watch the traffic carefully while you do this.',
      ja: '昼間でも夜間でも、後ろから来る運転者が見やすい位置に、停止表示器材を置か\u200bなければなりません。非常点滅表示灯だけでは足りません。置く\u2060ときは、後ろから来る車に十分注意します。',
    },
  },
];
