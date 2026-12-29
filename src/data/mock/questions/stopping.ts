import type { MockQuestion } from '../topics.ts';

export const stopping: MockQuestion[] = [
  {
    id: 'stopping-unloading',
    topic: 'stopping',
    answer: true,
    basis: [
      { source: 'act', article: '2', paragraph: 1 },
      { source: 'act', article: '45', paragraph: 1 },
    ],
    statement: {
      en: 'At a place with a no-parking sign and no other restriction, you stop to unload boxes. You finish in 4 minutes and stay close enough to drive off at once. You may do this, because it does not count as parking.',
      ja: '駐車禁止の標識があり、ほかの規制はない場所で、荷物を降ろすために車を止めます。いつでもすぐに運転できる状態で、4分で終わります。これは駐車に当たらないので、ここに止めてもかまいません。',
    },
    explanation: {
      en: 'Stopping to load or unload for up to 5 minutes counts as stopping, not parking. It becomes parking if it takes longer, or if you leave the car and cannot drive off at once.',
      ja: '荷物の積み降ろしのための5分以内の停止は、駐車ではなく停車です。5分を超えたり、車を離れてすぐに運転できない状態になったりすると、駐車になります。',
    },
  },
  {
    id: 'stopping-waiting-for-friend',
    topic: 'stopping',
    answer: false,
    basis: [
      { source: 'act', article: '2', paragraph: 1 },
      { source: 'act', article: '45', paragraph: 1 },
    ],
    statement: {
      en: 'There is a no-parking sign. You stop there and wait about 10 minutes for a friend to arrive. This is not parking as long as you stay in the driver\'s seat.',
      ja: '駐車禁止の標識がある場所で車を止め、友人が来るのを10分ほど待ちます。運転席に座ったままの場合、これは駐車には当たりません。',
    },
    explanation: {
      en: 'Waiting for someone counts as parking, even with the driver in the seat. A short stop while people get in or out is not parking, so arrive when your friend is ready.',
      ja: '運転者が車内にいても、人を待つために止まり\u2060続ける\u2060ことは駐車に当たります。人が乗り降りする\u2060ための停止は、駐車になりません。友人がすぐに乗れる頃に着くようにします。',
    },
  },
  {
    id: 'stopping-short-errand',
    topic: 'stopping',
    answer: true,
    basis: [{ source: 'act', article: '2', paragraph: 1 }],
    statement: {
      en: 'You stop at the side of the road and go into a shop to buy a drink. While you are inside, you cannot drive the car away at once. You are back after 2 minutes. This counts as parking.',
      ja: '道路の端に車を止め、飲み物を買いに店に入ります。店にいる間は、すぐに車を運転する\u2060ことができません。2分で戻ってきますが、これは駐車に当たります。',
    },
    explanation: {
      en: 'If the driver has left the car and cannot drive it at once, it is parked, however short the time. The 5-minute limit is only for loading and unloading goods.',
      ja: '運転者が車を離れて、すぐに運転できない状態にあれば、短い時間でも駐車になります。5分以内と\u2060いう決まりは、荷物の積み降\u2060ろ\u2060し\u2060に\u2060つ\u2060い\u2060て\u2060の\u2060も\u2060の\u2060で\u2060す。',
    },
  },
  {
    id: 'stopping-drop-off-no-parking',
    topic: 'stopping',
    answer: false,
    basis: [
      { source: 'act', article: '2', paragraph: 1 },
      { source: 'act', article: '45', paragraph: 1 },
    ],
    statement: {
      en: 'A place has a no-parking sign and no other restriction. You must not stop there, even if you only want to let a passenger out.',
      ja: '駐車禁止の標識があり、ほかの規制はない場所です。同乗者を降ろすための短い時間であっても、ここに車を止めてはいけません。',
    },
    explanation: {
      en: 'This sign prohibits parking, and stopping to let people in or out is not parking. Keep to the left edge and do not get in the way of other traffic. Where stopping is prohibited too, you cannot do this.',
      ja: 'この標識が禁止しているのは駐車で、人の乗り降りのための停止は駐車に当たりません。道路の左端に寄り、ほかの交通の妨げにならないように止めます。駐停車禁止の場所では、乗り降りのためでも止められません。',
    },
  },
  {
    id: 'stopping-after-crossing',
    topic: 'stopping',
    answer: false,
    basis: [{ source: 'act', article: '44', paragraph: 1 }],
    statement: {
      en: 'You have just driven over a pedestrian crossing. The ban on stopping close to a crossing applies only to the side before it, not to the first few metres after it.',
      ja: '横断歩道を通り過ぎた\u2060ところです。横断歩道の近くで停車が禁止されているのは手前側だけで、通り過ぎてすぐの場所では禁止されていません。',
    },
    explanation: {
      en: 'Stopping is prohibited on the crossing and within 5 metres of it, both before and after. A car standing there hides people who are crossing.',
      ja: '停車も駐車も、横断歩道の上と、その前後5メートル以内では禁止されています。近くに車が止まっていると、横断する人がほかの車から見えに\u2060くくなります。',
    },
  },
  {
    id: 'stopping-bus-stop-at-night',
    topic: 'stopping',
    answer: true,
    basis: [{ source: 'act', article: '44', paragraph: 1 }],
    statement: {
      en: 'You want to pick up a friend 7 metres from a bus stop sign. The last bus has gone, and no bus runs until morning. If no other rule stands in the way, you may stop there.',
      ja: 'バス停の標示板から7メートルの場所で、友人を車に乗せようと\u2060しています。最終バスはもう出ていて、朝までバスは走りません。ほかに停車を禁止する決まりがなければ、ここに停車してもかまいません。',
    },
    explanation: {
      en: 'Stopping is prohibited within 10 metres of a bus stop, but only during the hours when its buses run. During those hours you cannot stop there, even briefly.',
      ja: 'バス停から10メートル以内での停車と駐車は、そのバス停を使うバスの運行時間中に限って禁止されています。運行時間中は、短い時間でも停車できません。',
    },
  },
  {
    id: 'stopping-railway-distance',
    topic: 'stopping',
    answer: true,
    basis: [{ source: 'act', article: '44', paragraph: 1 }],
    statement: {
      en: 'You are 8 metres before a railway crossing, and your passenger wants to get out. There is no sign or marking about stopping. This is too close to the crossing for you to stop, even briefly.',
      ja: '踏切の8メートル手前で、同乗者が車を降りたいと言っています。停車に\u2060ついての標識や標示はありません。短い時間であっても、ここは停車するには踏切に近すぎます。',
    },
    explanation: {
      en: 'Stopping and parking are prohibited on a railway crossing and within 10 metres of it, both before and after. Letting a passenger out is no exception.',
      ja: '踏切の中と、その前後10メートル以内では、停車も駐車も禁止されています。同乗者を降ろすための短い停車でも、例外にはなりません。',
    },
  },
  {
    id: 'stopping-steep-hill',
    topic: 'stopping',
    answer: false,
    basis: [{ source: 'act', article: '44', paragraph: 1 }],
    statement: {
      en: 'No sign or marking deals with stopping on a steep hill. The ban on stopping there applies to cars going up, but not to cars going down.',
      ja: '急な坂に、停車についての標識や標示はありません。この坂で停車が禁止されるのは上りの車で、下りの車は禁止の対象になりません。',
    },
    explanation: {
      en: 'Stopping and parking are prohibited on a steep hill in both directions, and also near the top of any hill. You may still stop when a rule requires it or to avoid danger.',
      ja: '勾配の急な坂では、上りも下りも停車と駐車が禁止されています。坂の頂上付近も同じです。法令に従う場合や、危険を避ける\u2060ために一時\u2060停止する場合は別です。',
    },
  },
  {
    id: 'stopping-own-garage',
    topic: 'stopping',
    answer: false,
    basis: [{ source: 'act', article: '45', paragraph: 1 }],
    statement: {
      en: 'The garage of your own house opens onto the road. There is no sign or marking about parking, and you have no special permit. As only you use the garage, you may park on the road in front of its entrance, even if your car blocks it.',
      ja: '自宅の車庫の出入口が道路に面しています。駐車に\u2060ついての標識や標示はなく、特別な許可も受けていません。車庫を使うのは自分だけなので、出入口をふさぐ形になっても、その前の道路に駐車してかまいません。',
    },
    explanation: {
      en: 'Parking is prohibited within 3 metres of an entrance used by cars to a garage or car park. The law makes no exception for the owner.',
      ja: '車庫や駐車場などの自動車用の出入口から3メートル以内では、駐車が禁止されています。車庫の持ち主であっても、例外にはなりません。',
    },
  },
  {
    id: 'stopping-hydrant',
    topic: 'stopping',
    answer: true,
    basis: [{ source: 'act', article: '45', paragraph: 1 }],
    statement: {
      en: 'You want to park on a road with a fire hydrant. There is no sign or marking about parking, and you have no special permit. You must park more than 5 metres away from the hydrant.',
      ja: '消火栓のある道路に駐車しようと\u2060しています。駐車に\u2060ついての標識や標示はなく、特別な許可も受けていません。車は、消火栓から5メートルを超えて離れた場所に止め\u200bなければなりません。',
    },
    explanation: {
      en: 'Parking within 5 metres of a hydrant is prohibited even if no sign says so. A parked car would delay the fire brigade.',
      ja: '消火栓から5メートル以内は、標識がなくても駐車禁止です。車が止まっていると、消火活動の妨げになります。',
    },
  },
  {
    id: 'stopping-clearance',
    topic: 'stopping',
    answer: true,
    basis: [{ source: 'act', article: '45', paragraph: 2 }],
    statement: {
      en: 'You want to park on a road and go shopping. It is not a no-parking place, and the area has no special rule about clearance. Your car would leave 3 metres of road free on its right. This is too little, so you cannot park there.',
      ja: '道路に駐車して買い物に行こうと\u2060しています。駐車禁止の場所ではなく、余地に\u2060ついての特別な指定も\u2060ない区域です。駐車すると、車の右側に残る道路の幅は3メートルです。これでは余地が足りないので、ここには駐車できません。',
    },
    explanation: {
      en: 'A parked car must normally leave at least 3.5 metres of road free on its right. There are exceptions for loading while the driver stays ready to drive, and for helping someone sick or injured.',
      ja: '駐車する場合は、原則と\u2060して、車の右側の道路に3.5メートル以上の余地が必要です。運転者がすぐに運転できる状態で荷物を積み降ろす場合や、傷病者の救護のためやむを得ない場合は例外です。',
    },
  },
  {
    id: 'stopping-one-way-road',
    topic: 'stopping',
    answer: true,
    basis: [{ source: 'act', article: '47', paragraph: 2 }],
    statement: {
      en: 'No sign or marking on a one-way road shows how to park. There is more room on the right. Where you may park, you must still do so on the left.',
      ja: '一方通行の道路で、駐車の方法を指定する標識や標示はありません。右側のほうが広く空いていますが、駐車が禁止されていない場所では、左側に駐車し\u200bなければなりません。',
    },
    explanation: {
      en: 'The rule to park along the left edge has no exception for one-way roads. You may park in another way only where a sign or marking tells you to.',
      ja: '道路の左端に沿って駐車すると\u2060いう決まりに、一方\u2060通行の道路に\u2060ついての例外はありません。標識や標示で別の方\u2060法が指定されている場所では、それに従います。',
    },
  },
  {
    id: 'stopping-roadside-strip',
    topic: 'stopping',
    answer: false,
    basis: [
      { source: 'act', article: '47', paragraph: 3 },
      { source: 'order', article: '14-6' },
    ],
    statement: {
      en: 'A road has no pavement. A single solid white line marks off a strip 2 metres wide at the left edge, where pedestrians walk. Parking is not prohibited on this road. When you park, you must keep the whole car outside the strip.',
      ja: '歩道のない道路の左端に、白い実線1本で区切られた、幅2メートルの路側帯があり、歩行者が通ります。この道路では駐車は禁止されていません。駐車する\u2060ときは、車全体を車道に止め、路側帯に入らないようにし\u200bなければなりません。',
    },
    explanation: {
      en: 'If such a strip is wider than 0.75 metres, move into it to park and leave 0.75 metres free on your left for pedestrians. Stay out of a strip marked with two lines, whether both are solid or one is broken.',
      ja: 'このような路側帯の幅が0.75メートルを超える場合は、路側帯に入って駐車し、車の左側に歩行者のための0.75メートルの余地を空けます。実線2本や、実線と破線で区切られた路側帯には、入って駐車できません。',
    },
  },
  {
    id: 'stopping-lights-at-night',
    topic: 'stopping',
    answer: true,
    basis: [
      { source: 'act', article: '52', paragraph: 1 },
      { source: 'order', article: '18', paragraph: 2 },
    ],
    statement: {
      en: 'At night, you park a car on an ordinary road with a roadway 8 metres wide. The place is dark, and you put no warning triangle or reflector behind the car. You must leave its hazard lights, tail lights or parking lights on.',
      ja: '夜間、一般\u2060道路の幅8メートルの車道に乗用車を駐車します。照明がなく暗い場所で、車の後ろに停止表示板や反射板は置きません。この場合は、非常点滅表示灯、尾灯、駐車灯のいずれかをつけておか\u200bなければなりません。',
    },
    explanation: {
      en: 'On a roadway 5.5 metres wide or more, a car parked at night needs lights. On an ordinary road you can do without them if the car is lit well enough to be seen from 50 metres behind, or if an approved warning triangle or reflector stands behind it.',
      ja: '幅5.5メートル以上の車道では、夜間に駐車する車は灯火が必要です。一般\u2060道路では、50メートル後ろから車がはっきり見える明るい場所の場合や、基準に合う停止表示器材や反射板を後ろに置いた場合は、つけなくてもかまいません。',
    },
  },
  {
    id: 'stopping-parking-meter',
    topic: 'stopping',
    answer: false,
    basis: [{ source: 'act', article: '49-3', paragraph: 2 }],
    statement: {
      en: 'A sign limits parking to 60 minutes at this time of day, and there is a parking meter. If you pay again after 60 minutes, you can leave the car in the same place for 2 hours.',
      ja: 'パーキング・メーターがあり、標識で、今の時間帯の駐車は60分までと示されています。60分後にもう\u2060一度料金を払えば、同じ場所に続けて2時間駐車する\u2060ことが\u200bできます。',
    },
    explanation: {
      en: 'The limit counts from the moment the meter detects your car, and you must leave before it runs out. Paying again does not give you more time.',
      ja: '駐車できる時間は、メーターが車を感知した時から数えます。表示された時間を超えて、続けて駐車してはいけません。料金をもう\u2060一度払っても、延長はできません。',
    },
  },
  {
    id: 'stopping-reserved-spaces',
    topic: 'stopping',
    answer: true,
    basis: [
      { source: 'act', article: '45-2', paragraph: 1 },
      { source: 'act', article: '45-2', paragraph: 2 },
      { source: 'order', article: '14-5' },
    ],
    statement: {
      en: 'On some roads, a sign reserves parking spaces for certain drivers, such as those aged 70 or over who have a special badge. A pregnant driver with a Japanese ordinary licence can also apply for this badge.',
      ja: '道路によっては、標識で、専用の標章を持つ70歳以上の運転者などのための駐車場所が設けられています。日本の普通免許を持つ妊娠中の運転者も、この標章の交付を申請する\u2060ことができます。',
    },
    explanation: {
      en: 'The badge is for drivers aged 70 or over, for those who are pregnant or gave birth within the last 8 weeks, and for some drivers with a hearing or physical disability. It must be displayed at the front of the car while it is parked there.',
      ja: 'この標章の対象は、70歳以上の運転者、妊娠中か出産後8週間以内の運転者、聴覚や身体に一定の障害のある運転者です。駐車している間は、車の前面の見やすい場所に掲示します。',
    },
  },
  {
    id: 'stopping-engine-running',
    topic: 'stopping',
    answer: false,
    basis: [
      { source: 'act', article: '71' },
      { source: 'guide', article: '5-8', paragraph: 10 },
    ],
    statement: {
      en: 'You stop at the roadside and walk over to a vending machine. If you can see the car all the time, you may leave it unlocked with the engine running.',
      ja: '道路の端に車を止めて、近くの自動販売機まで歩いて行きます。車がずっと見えていれば、エンジンをかけたまま、ドアをロックせずに車を離れてもかまいません。',
    },
    explanation: {
      en: 'When you leave the car, stop the engine, put the brake on fully, and lock it so that nobody else can drive it away. This applies even to a short absence.',
      ja: '車を離れる\u2060ときは、エンジンを止めてブレーキを完全にかけ、他人に運転されないようにドアをロックするなどの措置をとります。短い時間でも同じです。',
    },
  },
  {
    id: 'stopping-passenger-door',
    topic: 'stopping',
    answer: false,
    basis: [{ source: 'act', article: '71' }],
    statement: {
      en: 'You have stopped at the roadside, and your passenger is about to get out. Making sure that the door is opened safely is the passenger\'s job alone, not the driver\'s.',
      ja: '道路の端に止まり、同乗者が降りようと\u2060しています。安全を確かめてからドアを開けるようにするのは、同乗者だけの責任で、運転者の義務ではありません。',
    },
    explanation: {
      en: 'The driver must also take steps so that passengers do not cause danger by opening a door. Look behind for bicycles and motorcycles, and tell your passenger when it is safe.',
      ja: '運転者にも、同乗者がドアを開けて危険を生じさせないようにする義務があります。後ろから自転車やオートバイが来ないかを確かめ、安全になってから降りて\u2060もらいます。',
    },
  },
];
