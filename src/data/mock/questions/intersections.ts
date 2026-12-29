import type { MockQuestion } from '../topics.ts';

export const intersections: MockQuestion[] = [
  {
    id: 'intersections-yield-to-left',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '36', paragraph: 1 }],
    statement: {
      en: 'Two roads of the same width cross, with no traffic lights, signs or centre lines. A car is coming from your left. It goes first, because it is on your left.',
      ja: '同じ幅の道路が交わる、信号機も標識も中央線も\u2060ない交差点で、左から車が近づいてきました。左から来ているので、この車が優先します。',
    },
    explanation: {
      en: 'Where neither road has priority, vehicles coming from the left go first. Remember it as "left before right".',
      ja: 'どちらの道路も優先ではない交差点では、左から来る車が優先します。「左が先」\u2060と覚えます。',
    },
  },
  {
    id: 'intersections-wider-road',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '36', paragraph: 2 }],
    statement: {
      en: 'At an intersection with no traffic lights, signs or centre lines, the crossing road is clearly wider than yours. A car on it is coming from your right. You are on its left, so it must give way to you.',
      ja: '信号機も標識も中央線もない交差点で、交差する道路の幅が、自分の道路より明らかに広くなっています。その道路を右から車が近づいてきました。自分はその車の左側にいるので、相手の車が進路を譲ら\u200bなければなりません。',
    },
    explanation: {
      en: 'Traffic on a clearly wider road goes first, whichever side it comes from. The rule about vehicles from the left is for roads of similar width.',
      ja: '明らかに幅の広い道路を通る車は、左右どちらから来ても優先します。左から来る車が優先するのは、同じような幅の道路が交わる場合です。',
    },
  },
  {
    id: 'intersections-priority-road',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '36', paragraph: 2 }],
    statement: {
      en: 'At an intersection without traffic lights, a road whose centre line continues through the intersection is a priority road, even if there is no priority road sign.',
      ja: '信号機のない交差点で、中央線が交差点の中も通っている道路は、優先\u2060道路の標識がなくても優先\u2060道路です。',
    },
    explanation: {
      en: 'A centre line, solid or dashed, that carries on through the intersection shows which road has priority. If the crossing road has one, go slowly enough to stop immediately and let its traffic pass.',
      ja: '交差点の中も通っている中央線は、実線でも破線でも、優先する道路の目印です。交差する道路の中央線が続いている\u2060ときは、徐行し、その道路の車を先に通します。',
    },
  },
  {
    id: 'intersections-right-turn-oncoming',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '37' }],
    statement: {
      en: 'You entered an intersection on green and are waiting to turn right. An oncoming car on green wants to go straight. You entered the intersection first, so the oncoming car must wait for you.',
      ja: '青信号で交差点に入り、右折しようと待っています。対向車も青信号で直進しようと\u2060しています。自分のほうが先に交差点に入ったので、対向車は自分が右折するまで待た\u200bなければなりません。',
    },
    explanation: {
      en: 'A vehicle turning right must let vehicles going straight or turning left go first. Entering the intersection first makes no difference.',
      ja: '右折する車は、直進する車や左折する車の進行を妨げてはいけません。先に交差点に入っていても、この決まりは変わりません。',
    },
  },
  {
    id: 'intersections-right-turn-oncoming-left',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '37' }],
    statement: {
      en: 'You want to turn right at an intersection, and an oncoming car wants to turn left into the same road. If your turn would get in its way, you must let it go first.',
      ja: '交差点で右折しようとした\u2060ところ、対向車が同じ道路へ左折しようと\u2060しています。右折が対向車の進行を妨げるのであれば、対向車を先に行かせ\u200bなければなりません。',
    },
    explanation: {
      en: 'When turning right, you give way to oncoming vehicles turning left as well as to those going straight. Both of you would arrive in the same road at the same moment.',
      ja: '右折する車は、直進する車だけでなく、左折する対向車の進行も妨げてはいけません。同時に曲がると、同じ道路の入り口で衝突する\u2060おそれがあります。',
    },
  },
  {
    id: 'intersections-right-turn-position',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '34', paragraph: 2 }],
    statement: {
      en: 'You are driving a car on a two-way road, and no sign or marking shows how to turn. The correct way to turn right is to move as close to the centre of the road as you can beforehand and pass just inside the centre of the intersection.',
      ja: '対面通行の道路を自動車で走っています。右折の方法を指定する標識や標示はありません。右折する\u2060ときは、あらかじめできるだけ道路の中央に寄り、交差点の中心のすぐ内側を通るのが正しい方法です。',
    },
    explanation: {
      en: 'Moving to the centre shows others what you will do and leaves room on your left. Passing just inside the centre stops you from cutting the corner into oncoming traffic.',
      ja: '中央に寄ることで、右折する\u2060ことがほかの車に伝わり、左側を通る車の妨げにもなりにくくなります。中心のすぐ内側を通るのは、大きく内側を回って対向車とぶつかるのを防ぐためです。',
    },
  },
  {
    id: 'intersections-right-turn-one-way',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '34', paragraph: 4 }],
    statement: {
      en: 'You are driving a car on a one-way road with no lane markings. To turn right at an intersection, you must move to the centre of the road beforehand.',
      ja: '車線の標示がない一方通行の道路を、自動車で走っています。交差点で右折する\u2060ときは、あらかじめ道路の中央に寄ら\u200bなければなりません。',
    },
    explanation: {
      en: 'On a one-way road, move to the right edge instead. There is no oncoming traffic, and waiting in the centre could lead to a collision with vehicles passing on your right.',
      ja: '一方通行の道路では、中央ではなく右端に寄ります。対向車が来ないためです。中央から右折すると、右側を通る車と衝突する\u2060おそれがあります。',
    },
  },
  {
    id: 'intersections-left-turn-swing',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '34', paragraph: 1 }],
    statement: {
      en: 'Before turning left at an intersection in an ordinary car, you may swing out to the right first to make the turn easier.',
      ja: '普通の乗用車で交差点を左折する\u2060ときは、曲がりやすいように、いったん右に膨らんでから左折してもかまいません。',
    },
    explanation: {
      en: 'Move as close to the left edge as you can before the turn, and stay along it. Swinging out opens a gap on your left that a bicycle or motorcycle may enter.',
      ja: '左折する\u2060ときは、あらかじめできるだけ道路の左端に寄り、左端に沿って曲がります。右に膨らむと左側が空き、そこに自転車やオートバイが入ってくる\u2060おそれがあります。',
    },
  },
  {
    id: 'intersections-stop-sign-no-line',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '43' }],
    statement: {
      en: 'An intersection without traffic lights has a stop sign, but no stop line and no pedestrian crossing. The place to stop is just before the intersection.',
      ja: '信号機のない交差点に「止まれ」\u2060の標識がありますが、停止線も横断歩道もありません。この場合に停止する位置は、交差点の直前です。',
    },
    explanation: {
      en: 'With a stop line, you stop just before the line. Without one, you stop just before the intersection, not beside the sign or inside the intersection.',
      ja: '停止線があれば、その直前で停止します。なければ、標識の真横や交差点の中ではなく、交差点の直前で停止します。',
    },
  },
  {
    id: 'intersections-after-stopping',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '43' }],
    statement: {
      en: 'You have stopped at a stop sign. A car is close, coming from the right on the crossing road, which has no stop sign. Now that you have stopped, the other car must let you go first.',
      ja: '「止まれ」の標識に従って一時\u2060停止しました。標識のない交差道路を、右から車がすぐ近くまで来ています。こちらが一時\u2060停止を済ませた後は、相手の車が進路を譲ら\u200bなければなりません。',
    },
    explanation: {
      en: 'Stopping does not give you a turn. Traffic on the crossing road goes first, from the right as well as the left. Wait until you can go without making anyone brake.',
      ja: '一時\u2060停止をしても、先に進めるようになるわけではありません。左右どちらから来る車も優先します。相手に急ブレーキをかけさせずに進めるようになるまで待ちます。',
    },
  },
  {
    id: 'intersections-roundabout-priority',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '37-2', paragraph: 1 }],
    statement: {
      en: 'When you enter a roundabout, you must give way to the vehicles already going round it.',
      ja: '環状交差点に入る\u2060ときは、すでに環状交差点の中を通行している車の進行を妨げてはいけません。',
    },
    explanation: {
      en: 'Vehicles inside the roundabout always go first. Approach slowly and enter when there is a gap.',
      ja: '環状交差点では、中を通行している車が優先します。徐行して近づき、車の間\u2060隔が空いてから入ります。',
    },
  },
  {
    id: 'intersections-roundabout-signal',
    topic: 'intersections',
    answer: true,
    basis: [
      { source: 'act', article: '53', paragraph: 2 },
      { source: 'order', article: '21', paragraph: 2 },
    ],
    statement: {
      en: 'When you leave a roundabout, you must always signal left.',
      ja: '環状交差点を出る\u2060ときは、必ず左の合図をし\u200bなければなりません。',
    },
    explanation: {
      en: 'Signal as soon as you have passed the exit before yours, or as you enter if you take the first exit. Drivers waiting to enter can then see that there will be a gap.',
      ja: '出ようとする出口の一つ手前の出口を過ぎた\u2060ときに、合図を始めます。最初の出口で出る場合は、環状交差点に入った\u2060ときです。入ろうと待っている車に、出る\u2060ことが伝わります。',
    },
  },
  {
    id: 'intersections-roundabout-approach',
    topic: 'intersections',
    answer: false,
    basis: [
      { source: 'act', article: '35-2', paragraph: 1 },
      { source: 'act', article: '35-2', paragraph: 2 },
    ],
    statement: {
      en: 'You are coming to a roundabout with no markings that show which part to use. To turn right there, you must move to the centre of the road before you enter.',
      ja: '通行する部分を指定する標示のない環状交差点に近づいています。ここで右折する\u2060ときは、入る前に道路の中央に寄ら\u200bなければなりません。',
    },
    explanation: {
      en: 'At a roundabout, keep to the left edge of the road whichever way you are going, then go round slowly along the outer edge. This differs from a right turn at an ordinary intersection.',
      ja: '環状交差点では、どの方\u2060向へ進むときも、あらかじめ道路の左端に寄り、環状交差点の側端に沿って徐行します。普通の交差点での右折とは方\u2060法が違います。',
    },
  },
  {
    id: 'intersections-blind',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '42' }],
    statement: {
      en: 'You are coming to an intersection where you cannot see to the left or right. It has no traffic lights, and you are not on a priority road. You must slow down until you could stop immediately, even without a sign telling you to.',
      ja: '左右の見通しがきかない交差点に入ろうと\u2060しています。信号機はなく、自分の道路は優先\u2060道路ではありません。この場合は、徐行の標識がなくても徐行し\u200bなければなりません。',
    },
    explanation: {
      en: 'A child or bicycle could appear with no warning. The duty falls away only where traffic lights or an officer control the intersection, or where you are on a priority road.',
      ja: '子供や自転車が急に飛び出してくることがあり\u2060ま\u2060す。徐行しなくて\u2060よいのは、信号機などで交通整理が行われている場合と、優先\u2060道路を通行している場合だけです。',
    },
  },
  {
    id: 'intersections-blocked-ahead',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '50', paragraph: 1 }],
    statement: {
      en: 'Your light is green, but the queue ahead means that you would have to stop inside the intersection and block the crossing road. Even in this case, you can enter while your light is green.',
      ja: '前方の信号は青ですが、先が渋滞していて、進むと交差点の中で止まり、交差する道路の車を妨げそうです。このような場合でも、青信号で\u2060あれば交差点に入る\u2060ことができます。',
    },
    explanation: {
      en: 'Wait before the intersection until there is room on the other side. If the light changes while you are stuck inside, nobody can cross.',
      ja: '交差点の先に空きができるまで、手前で待た\u200bなければなりません。中で止まったまま信号が変わると、交差する道路の車が進めなくなります。',
    },
  },
  {
    id: 'intersections-emergency-vehicle',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '40', paragraph: 1 }],
    statement: {
      en: 'You are driving through an intersection when an ambulance approaches with its siren and red light on. You must stop at once, inside the intersection.',
      ja: '交差点の中を走っている\u2060ときに、サイレンを鳴らし、赤色灯をつけた救急車が近づいてきました。この場合は、すぐに交差点の中で停止し\u200bなければなりません。',
    },
    explanation: {
      en: 'Clear the intersection first, then pull over to the left and stop. On a one-way road, use the right side if pulling left would block the ambulance. A car standing inside the intersection could block the ambulance\'s path.',
      ja: 'まず交差点から出て、道路の左側に寄って一時\u2060停止します。一方\u2060通行の道路で、左に寄ると救急車の妨げになる場合は、右側に寄ります。交差点の中で止まると、救急車の進路をふさぐ\u2060おそれがあります。',
    },
  },
  {
    id: 'intersections-keep-left-after-turn',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '17', paragraph: 4 }],
    statement: {
      en: 'You turn right onto a two-way road that is wide enough and has nothing blocking it. After the turn, you must drive on the left side of that road.',
      ja: '交差点を右折して、十分な幅があり障害物も\u2060ない、対面通行の道路に入ります。右折した後は、その道路の左側を通行し\u200bなければなりません。',
    },
    explanation: {
      en: 'Vehicles in Japan keep to the left of the centre. Drivers from countries that keep right can easily end up on the wrong side after a turn. When you turn right, head for the far side of the road; when you turn left, stay on the near side.',
      ja: '日本では、車は道路の中央より左側を通行します。右側通行の国で運転してきた人は、曲がった後に右側へ入りやすいので注意します。右折の\u2060ときは道路の奥の側に、左折の\u2060ときは手前の側に入ります。',
    },
  },
  {
    id: 'intersections-lane-arrows',
    topic: 'intersections',
    answer: false,
    basis: [
      { source: 'act', article: '35', paragraph: 1 },
      { source: 'signs', article: 'table-5', item: '110' },
    ],
    statement: {
      en: 'Each lane before an intersection has a white arrow painted on it. You are in the lane marked straight ahead only. You may turn right from it if no other vehicle is near.',
      ja: '交差点の手前で、車線ごとに白い矢印が路面に描かれています。自分は直進の矢印だけの車線にいます。近くにほかの車がいなければ、この車線から右折してもかまいません。',
    },
    explanation: {
      en: 'You must go in the direction marked for your lane. If you are in the wrong lane, follow its arrow and find another way.',
      ja: '車線に指定された方向に進ま\u200bなければなりません。車線を間違えた\u2060ときは、その矢印に従って進み、別の道を通ります。',
    },
  },
  {
    id: 'intersections-approach-priority-road',
    topic: 'intersections',
    answer: true,
    basis: [{ source: 'act', article: '36', paragraph: 3 }],
    statement: {
      en: 'At an intersection without traffic lights, the crossing road is a priority road and yours is not. You must enter slowly enough to stop immediately, even if there is no stop sign.',
      ja: '信号機のない交差点で、交差する道路は優先\u2060道路ですが、自分の道路は優先\u2060道路ではありません。「止まれ」\u2060の標識がなくても、交差点に入る\u2060ときは徐行し\u200bなければなりません。',
    },
    explanation: {
      en: 'Traffic on the priority road goes first and may not slow down for you. The same duty applies when the crossing road is clearly wider than yours.',
      ja: '優先\u2060道路の車が先に進むので、相手が減速してくれるとは限りません。交差する道路の幅が明らかに広い場合も、同じように徐行し\u200bなければなりません。',
    },
  },
  {
    id: 'intersections-tram',
    topic: 'intersections',
    answer: false,
    basis: [{ source: 'act', article: '36', paragraph: 1 }],
    statement: {
      en: 'Two roads of the same width cross, with no traffic lights or signs, and neither is a priority road. A tram is coming from your right. You may go first, because you are on its left.',
      ja: '同じ幅の道路が交わる、信号機も標識も\u2060ない交差点です。どちらも優先\u2060道路ではありません。右から路面電車が近づいてきましたが、自分はその左側にいるので、先に進んでもかまいません。',
    },
    explanation: {
      en: 'At such an intersection, trams on the crossing road go first whether they come from the left or the right. A tram also needs much more distance to stop than a car.',
      ja: 'このような交差点では、交差する道路の路面電車が、左右どちらから来ても優先します。路面電車は、自動車より止まるまでの距離も長くなります。',
    },
  },
  {
    id: 'intersections-turning-speed',
    topic: 'intersections',
    answer: true,
    basis: [
      { source: 'act', article: '34', paragraph: 1 },
      { source: 'act', article: '34', paragraph: 2 },
      { source: 'act', article: '2', paragraph: 1 },
    ],
    statement: {
      en: 'When you turn left or right at an intersection, you must go slowly enough to stop immediately, even if the light is green and nobody seems to be crossing.',
      ja: '交差点で左折や右折をする\u2060ときは、青信号で、横断する人が見えなくても、徐行し\u200bなければなりません。',
    },
    explanation: {
      en: 'The rule applies to every turn. People and bicycles can be hidden by your car\'s pillars or arrive at the crossing at the last moment.',
      ja: 'この決まりは、すべての左折と右折に当てはまります。車の柱の陰に歩行者や自転車が隠れていたり、直前に横断歩道に来たりする\u2060ことがあります。',
    },
  },
];
