import type { MockQuestion } from '../topics.ts';

export const signs: MockQuestion[] = [
  {
    id: 'signs-stop',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '43' },
      { source: 'signs', article: 'table-1', item: '330' },
      { source: 'signs', article: 'table-2', item: '330' },
    ],
    statement: {
      en: 'An intersection without traffic lights has a red sign shaped like an upside-down triangle, with the white word 止まれ. You must always stop completely, even when no one else is in sight.',
      ja: '信号機のない交差点に、赤い逆三角形に白い文字で「止まれ」\u2060と書かれた標識があります。ほかの車や歩行者が見えない\u2060ときでも、必ず一時\u2060停止し\u200bなければなりません。',
    },
    explanation: {
      en: 'This sign orders a full stop every time. Slowing down is not enough: crossing traffic goes first, and you may not see it until you have stopped.',
      ja: 'この標識がある場所では、必ず一時\u2060停止し\u200bなければなりません。交差する道路の車が優先し、止まらなければその車に気付かないこともある\u2060ため、減速するだけでは不十分です。',
    },
  },
  {
    id: 'signs-slow-down',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '2', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '329' },
      { source: 'signs', article: 'table-2', item: '329' },
    ],
    statement: {
      en: 'A white sign shaped like an upside-down triangle, with a red border and the blue word 徐行, sets a speed limit of 30 km/h.',
      ja: '赤い枠の付いた白い逆三角形に青い文字で「徐行」\u2060と書かれた標識は、最高速度が時速\u206030キロである\u2060ことを示しています。',
    },
    explanation: {
      en: 'It tells you to drive slowly enough to stop immediately. The law gives no figure in km/h, so choose a speed that lets you stop at once if someone appears.',
      ja: 'この標識は、すぐに停止できるような速度で進むことを指定しています。時速何キロと\u2060いう決まりはありません。人や車が現れてもすぐに止まれる速度まで落とします。',
    },
  },
  {
    id: 'signs-no-entry',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '8', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '303' },
      { source: 'signs', article: 'table-2', item: '303' },
    ],
    statement: {
      en: 'A round red sign with a white horizontal bar means that vehicles must not enter from that side.',
      ja: '赤い円の中に白い横線が1本ある標識は、車がその方\u2060向から進入してはならない\u2060ことを示しています。',
    },
    explanation: {
      en: 'It usually stands at the exit of a one-way road. If you drove in, you would meet traffic head-on.',
      ja: '主に一方通行の道路の出口にある標識です。ここから進入すると、対向してくる車と正面衝突する\u2060おそれがあります。',
    },
  },
  {
    id: 'signs-closed-to-vehicles',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'signs', article: 'table-1', item: '302' },
      { source: 'signs', article: 'table-2', item: '302' },
      { source: 'signs', article: 'table-1', item: '301' },
    ],
    statement: {
      en: 'A round white sign has a red border and a single red diagonal bar, with no picture or words. It closes the road to pedestrians as well as vehicles.',
      ja: '赤い枠の付いた白い円に赤い斜線が1本だけあり、絵や文字のない標識があります。この標識は、車だけでなく歩行者の通行も禁止しています。',
    },
    explanation: {
      en: 'It closes the road to vehicles only, so expect people walking there. The sign that closes a road to everyone has a red X and the word 通行止.',
      ja: 'この標識が禁止しているのは車の通行だけなので、歩行者が通っている\u2060ことがあります。歩行者も通行できない標識には、赤い×印と「通行止」\u2060の文字があります。',
    },
  },
  {
    id: 'signs-no-stopping',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '44', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '315' },
      { source: 'signs', article: 'table-2', item: '315' },
    ],
    statement: {
      en: 'A round blue sign has a red border and a red X, and shows no hours. You may stop there for a moment to let a passenger out.',
      ja: '赤い枠の付いた青い円に赤い×印があり、時間の表示がない標識があります。同乗者を降ろすための短い時間で\u2060あれば、ここに停車してもかまいません。',
    },
    explanation: {
      en: 'The red X prohibits stopping as well as parking, however short the stop. The sign with one red diagonal bar prohibits parking only.',
      ja: '赤い×印の標識は、駐車だけでなく、短い時間の停車も禁止しています。赤い斜線が1本の標識は、駐車だけを禁止するものです。',
    },
  },
  {
    id: 'signs-parking-hours',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '45', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '316' },
      { source: 'signs', article: 'table-2', item: '316' },
    ],
    statement: {
      en: 'A no-parking sign shows the numbers 8-20. If no other rule prohibits parking there, you may park at 9 p.m.',
      ja: '駐車禁止の標識に「8-\u206020」\u2060と書かれています。ほかに駐車を禁止する決まりがなければ、午後\u20609時にここに駐車してもかまいません。',
    },
    explanation: {
      en: 'This sign prohibits parking from 8 a.m. to 8 p.m. The numbers are hours on the 24-hour clock, so 20 means 8 p.m. Other parking rules, such as those near intersections, still apply at any hour.',
      ja: 'この標識が駐車を禁止しているのは、午前\u20608時から午後\u20608時までです。数字は24時間制の時刻で、20は午後\u20608時を表します。ただし、交差点の近くなど、ほかの決まりで駐車が禁止されている場所には、いつでも駐車できません。',
    },
  },
  {
    id: 'signs-one-way',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '8', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '326' },
      { source: 'signs', article: 'table-2', item: '326' },
    ],
    statement: {
      en: 'A blue rectangular sign showing only one large white arrow marks a one-way road. Vehicles can travel only in the direction of the arrow.',
      ja: '青い長方形に大きな白い矢印が1本だけ描かれた標識は、一方\u2060通行を示しています。車は矢印の方\u2060向に\u2060しか通行できません。',
    },
    explanation: {
      en: 'Driving against the arrow is prohibited. Do not confuse it with the round blue signs with arrows, which show the directions you may take.',
      ja: '矢印と反対の方向に通行する\u2060ことは禁止されています。矢印のある青い円形の標識は、進んでも\u2060よい方\u2060向を示すもので、これとは別の標識です。',
    },
  },
  {
    id: 'signs-permitted-directions',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '8', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '311' },
      { source: 'signs', article: 'table-2', item: '311' },
    ],
    statement: {
      en: 'A round blue sign at an intersection shows a white arrow pointing straight ahead with a branch to the left. If no vehicle is coming, a right turn is allowed there.',
      ja: '交差点に、直進の矢印から左向きの矢印が分かれている、青地に白の円形の標識があります。対向車が来ていなければ、この交差点で右折する\u2060ことができます。',
    },
    explanation: {
      en: 'You may go only in the directions the arrows show: here, straight ahead or left. A right turn is prohibited even when the road is empty.',
      ja: '矢印が示す方向以外には進めません。この標識では、直進と左折だけができます。ほかに車がいなくても、右折は禁止されています。',
    },
  },
  {
    id: 'signs-minimum-speed',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '23' },
      { source: 'signs', article: 'table-1', item: '324' },
      { source: 'signs', article: 'table-2', item: '324' },
    ],
    statement: {
      en: 'A round white sign with a red border shows the blue number 30 with a blue line under it. It means that you must not drive faster than 30 km/h.',
      ja: '赤い枠の付いた白い円に青い文字で「30」\u2060と書かれ、その下に青い線が引かれた標識があります。これは、時速\u206030キロを超えて走ってはならない\u2060ことを示しています。',
    },
    explanation: {
      en: 'The line under the number makes it a minimum speed. Do not drive slower than this unless the law requires it or you need to avoid danger. A number without the line is the maximum.',
      ja: '数字の下に線があるものは最低速度の標識です。法令に従って減速する\u2060ときや、危険を防ぐ\u2060ためやむを得ない\u2060ときを除き、これより遅い速度で走ってはいけません。線がなければ最高速度を示します。',
    },
  },
  {
    id: 'signs-yellow-centre-line',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '17', paragraph: 5 },
      { source: 'signs', article: 'table-5', item: '102' },
      { source: 'signs', article: 'table-6', item: '102' },
    ],
    statement: {
      en: 'A solid yellow line along the centre of the road prohibits all overtaking, even when you stay completely on the left side of the line.',
      ja: '道路の中央に引かれた黄色の実線は、線の左側だけを通る場合も含め、すべての追い\u2060越しを禁止しています。',
    },
    explanation: {
      en: 'The line prohibits moving onto the right side of the road to overtake, where you could meet oncoming traffic. Other bans on overtaking, such as those near crossings, still apply.',
      ja: 'この線が禁止しているのは、追い\u2060越しのために道路の右側には\u2060み出す\u2060ことです。対向車と衝突する\u2060おそれがあるからです。ただし、横断歩道の手前など、ほかの決まりで追い\u2060越しが禁止される場所もあります。',
    },
  },
  {
    id: 'signs-yellow-lane-line',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '26-2', paragraph: 3 },
      { source: 'signs', article: 'table-5', item: '102-2' },
      { source: 'signs', article: 'table-6', item: '102-2' },
    ],
    statement: {
      en: 'Two lanes going the same way are divided by a solid yellow line. You must not cross it just because the other lane is moving faster.',
      ja: '同じ方向に進む二つの車線が、黄色の実線で区切られています。隣の車線のほうが速く流れていると\u2060いう理由で、この線を越えて車線を変更してはいけません。',
    },
    explanation: {
      en: 'A yellow line between lanes prohibits changing lanes. You may cross it only in cases such as making way for an emergency vehicle or passing roadworks that block your lane.',
      ja: '車線の間にある黄色の線は、車線の変更を禁止しています。越えても\u2060よいのは、緊急自動車に進路を譲る\u2060ときや、道路工事などで自分の車線を通れない\u2060ときなどに限られます。',
    },
  },
  {
    id: 'signs-diamond-marking',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'signs', article: 'table-5', item: '210' },
      { source: 'signs', article: 'table-6', item: '210' },
    ],
    statement: {
      en: 'The outline of a white diamond painted on the road means that there is a crossing for pedestrians or bicycles ahead.',
      ja: '路面に白い線で描かれたひし形は、前方に横断歩道か自転車横断帯がある\u2060ことを示しています。',
    },
    explanation: {
      en: 'It is painted before the crossing to give you time. When you see it, look for people about to cross and be ready to stop.',
      ja: '横断歩道などに近づいている\u2060ことを、手前で知らせる標示です。これを見たら、渡ろうと\u2060している人がいないか確かめ、止まれるように準備します。',
    },
  },
  {
    id: 'signs-keep-clear-box',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '50', paragraph: 2 },
      { source: 'signs', article: 'table-5', item: '107' },
      { source: 'signs', article: 'table-6', item: '107' },
    ],
    statement: {
      en: 'In front of a fire station, a white frame is painted on the road, with short slanting lines along its inner edges. You must keep out of it only while a fire engine is leaving.',
      ja: '消防署の前の路面に、内側の縁に沿って短い斜線が並ぶ白い枠が描かれています。この枠に入ってはいけないのは、消防車が出てくる\u2060ときだけです。',
    },
    explanation: {
      en: 'Never enter this area if you might have to stop inside it, whether or not a fire engine is in sight. Wait before the frame until there is room beyond it, so that emergency vehicles can get out.',
      ja: '消防車が見えなくても、この枠の中で止まることになる\u2060おそれがある\u2060ときは、入ってはいけません。消防車などの出入りを妨げないように、枠の先に空きができるまで手前で待ちます。',
    },
  },
  {
    id: 'signs-pedestrians-only',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '8', paragraph: 1 },
      { source: 'act', article: '9' },
      { source: 'signs', article: 'table-1', item: '325-4' },
      { source: 'signs', article: 'table-2', item: '325-4' },
    ],
    statement: {
      en: 'A round blue sign shows a white adult and child walking, with no plate below it. To drive along this road, you must go slowly, but you do not need a permit.',
      ja: '青い円に、歩いている大人と子供が白く描かれ、補助標識の付いていない標識があります。この道路を車で通る\u2060ときは、徐行し\u200bなければなりませんが、許可は必要ありません。',
    },
    explanation: {
      en: 'The road is for pedestrians, and vehicles are prohibited. Only drivers with a police permit, or vehicles exempted from the ban, may use it, and they must go slowly and watch for people.',
      ja: '歩行者のための道路なので、車は通行できません。通れるのは、警察署長の許可を受けた車や、禁止の対象から除かれた車だけです。その場合も、歩行者に特に注意して徐行し\u200bなければなりません。',
    },
  },
  {
    id: 'signs-railway-crossing',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'signs', article: 'table-1', item: '207' },
      { source: 'signs', article: 'table-2', item: '207' },
    ],
    statement: {
      en: 'A yellow diamond-shaped sign with a black steam locomotive warns that there is a railway crossing ahead.',
      ja: '黄色いひし形に黒い蒸気機関車が描かれた標識は、前方に踏切がある\u2060ことを知らせています。',
    },
    explanation: {
      en: 'Yellow diamond-shaped signs warn of what is ahead. Slow down in good time, so that you can stop before the crossing.',
      ja: '黄色いひし形の標識は、前方の危険や注意すべき状況を知らせる\u2060ものです。踏切の手前で止まれるように、早めに速度を落とします。',
    },
  },
  {
    id: 'signs-exclamation-mark',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'signs', article: 'table-1', item: '215' },
      { source: 'signs', article: 'table-2', item: '215' },
      { source: 'guide', article: '1-2', paragraph: 2 },
    ],
    statement: {
      en: 'A yellow diamond-shaped sign with a black exclamation mark orders drivers to stop before going on, even when they see no danger.',
      ja: '黄色いひし形に黒い「！」が描かれた標識は、危険な\u2060ものが見えなくても、一時\u2060停止を命じる\u2060ものです。',
    },
    explanation: {
      en: 'It is a warning, not an order to stop. It tells you that there is some danger ahead, so go on with care. The red sign with the word 止まれ is the one that orders you to stop.',
      ja: 'これは警戒標識で、一時\u2060停止を命じる\u2060ものではありません。前方に何らかの危険がある\u2060ことを知らせているので、注意して進みます。一時\u2060停止を命じるのは「止まれ」\u2060の赤い標識です。',
    },
  },
  {
    id: 'signs-two-way-traffic',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'signs', article: 'table-1', item: '212-2' },
      { source: 'signs', article: 'table-2', item: '212-2' },
    ],
    statement: {
      en: 'A yellow diamond-shaped sign with two black arrows side by side, one pointing up and one pointing down, warns that the road ahead carries traffic in both directions.',
      ja: '黄色いひし形に、上向きと下向きの黒い矢印が並んで描かれた標識は、この先が対面通行の道路である\u2060ことを知らせています。',
    },
    explanation: {
      en: 'Vehicles will be coming towards you from this point on. Keep to the left side of the road, even if you have just left a one-way section.',
      ja: 'この先では対向車が来ます。それまで一方\u2060通行の区間を走っていた場合も、道路の左側を通る\u2060ことを忘れてはいけません。',
    },
  },
  {
    id: 'signs-roundabout',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '4', paragraph: 3 },
      { source: 'signs', article: 'table-1', item: '327-10' },
      { source: 'signs', article: 'table-2', item: '327-10' },
    ],
    statement: {
      en: 'A round blue sign with three curved white arrows forming a ring means that you must go round the circular intersection clockwise.',
      ja: '青い円に、輪を作るように並んだ3本の白い矢印が描かれた標識は、環状の交差点を右回り（時計回り）\u2060に通行し\u200bなければならない\u2060ことを示しています。',
    },
    explanation: {
      en: 'In Japan traffic keeps left, so it goes round clockwise. Turn left as you enter. Going the other way would put you head-on into other vehicles.',
      ja: '日本では車は左側を通行する\u2060ため、環状の交差点は右回りに進みます。入る\u2060ときは左へ進みます。逆に回ると、ほかの車と正面から向かい\u2060合ってしまいます。',
    },
  },
  {
    id: 'signs-priority-road',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '36', paragraph: 2 },
      { source: 'signs', article: 'table-1', item: '405' },
      { source: 'signs', article: 'table-2', item: '405' },
    ],
    statement: {
      en: 'A blue square sign on your road shows a thick white arrow pointing up, crossed by a thinner white bar. It means that the crossing road has priority over yours.',
      ja: '通行している道路に、上\u2060向きの太い白い矢印と、それに交わる細い白い横線が描かれた、青い正方\u2060形の標識があります。これは、交差する道路のほうが優先する\u2060ことを示しています。',
    },
    explanation: {
      en: 'The thick arrow is your road, and the sign says that yours is the priority road. Vehicles on the crossing road must not get in your way, but stay alert, as some may still pull out.',
      ja: '太い矢印は自分の道路を表し、自分のほうが優先\u2060道路である\u2060ことを示しています。交差する道路の車は、こちらの進行を妨げてはいけません。それでも飛び出してくる車に注意します。',
    },
  },
  {
    id: 'signs-bus-priority-lane',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '20-2', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '327-5' },
      { source: 'signs', article: 'table-2', item: '327-5' },
    ],
    statement: {
      en: 'A blue square sign for a lane shows a white bus and the word 優先. Ordinary cars are never allowed to drive in that lane.',
      ja: '青い正方形に白いバスの絵と「優先」\u2060の文字がある、車線に\u2060ついての標識があります。普通の乗用車は、この車線を決して通行してはいけません。',
    },
    explanation: {
      en: '優先 means priority. Cars may use the lane, but must move out promptly when a route bus comes up behind, and must not enter when traffic is too heavy to get out again. A lane marked 専用 is reserved for the vehicles shown.',
      ja: '「優先」の車線は、ほかの車も通行できます。ただし、後ろから路線バスが近づいてきたら、速やかに車線の外に出\u200bなければなりません。混雑して出られなくなりそうな\u2060ときは、初めから通行できません。「専用」\u2060と書かれた車線は、表示された車のための\u2060ものです。',
    },
  },
  {
    id: 'signs-within-section',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'signs', article: 'table-1', item: '506' },
      { source: 'signs', article: 'table-2', item: '506' },
    ],
    statement: {
      en: 'Below a no-parking sign is a small white plate with one arrow that points both left and right. It means that you are within the no-parking section.',
      ja: '駐車禁止の標識の下に、左右両方を指す1本の矢印が描かれた、小さな白い補助標識があります。これは、駐車禁止の区間内である\u2060ことを示しています。',
    },
    explanation: {
      en: 'The rule applies on both sides of the sign, so moving the car a few metres along the road does not help. Other plates mark where a section begins and ends.',
      ja: '標識の手前も先も駐車禁止なので、少し前後に移動しても駐車できません。区間の始まりと終わりは、別の補助標識で示されます。',
    },
  },
  {
    id: 'signs-two-stop-lines',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'signs', article: 'table-5', item: '203-2' },
      { source: 'signs', article: 'table-6', item: '203-2' },
    ],
    statement: {
      en: 'Before a traffic light there are two stop lines, one marked 二輪 and the other marked 四輪. When the light is red, you must stop a car at the line nearer to the light.',
      ja: '信号機の手前に、「二輪」と「四輪」\u2060の文字が付いた2本の停止線があります。赤信号の\u2060とき、乗用車は信号機に近い\u2060ほうの線で停止し\u200bなければなりません。',
    },
    explanation: {
      en: 'The line nearer to the light is for motorcycles, mopeds and bicycles (二輪). Cars stop at the line further back (四輪), which leaves room for them in front.',
      ja: '信号機に近いほうの線は、オートバイや自転車などの「二輪」\u2060のための\u2060ものです。乗用車は、その場所を空ける\u2060ために、手前にある「四輪」\u2060の線で止まります。',
    },
  },
  {
    id: 'signs-tyre-chains',
    topic: 'signs',
    answer: false,
    basis: [
      { source: 'act', article: '8', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '310-3' },
      { source: 'signs', article: 'table-2', item: '310-3' },
    ],
    statement: {
      en: 'A round blue sign shows a white tyre with a chain on it. A car with winter tyres can drive on without chains.',
      ja: '青い円に、チェーンを巻いたタイヤが白く描かれた標識があります。冬用タイヤを付けた車は、チェーンを取り付けていなくても進むことができます。',
    },
    explanation: {
      en: 'The sign closes the road to every vehicle without tyre chains. Winter tyres alone are not enough. Fit chains or take another road.',
      ja: 'この標識は、タイヤチェーンを取り付けていない車の通行を禁止しています。冬用タイヤだけでは通れません。チェーンを取り付けるか、別の道路を通ります。',
    },
  },
  {
    id: 'signs-sound-horn',
    topic: 'signs',
    answer: true,
    basis: [
      { source: 'act', article: '54', paragraph: 1 },
      { source: 'signs', article: 'table-1', item: '328' },
      { source: 'signs', article: 'table-2', item: '328' },
    ],
    statement: {
      en: 'A round blue sign shows a white horn with zigzag lines coming out of it, with no plate below it. You must sound your horn there, even if you see no other vehicle.',
      ja: '青い円に、ジグザグの線が出ているラッパが白く描かれ、補助標識の付いていない標識があります。ほかの車が見えなくても、この場所では警音器を鳴らさ\u200bなければなりません。',
    },
    explanation: {
      en: 'The sign stands where you cannot see what is coming, such as a blind bend. The horn warns drivers who cannot see you either. Elsewhere, use it only to avoid danger.',
      ja: '見通しのきかない曲がり角など、先が見えない場所にある標識です。警音器で、相手に自分の車が来る\u2060ことを知らせます。指定された場所のほかでは、危険を避ける\u2060ためやむを得ない\u2060ときに\u2060しか鳴らしてはいけません。',
    },
  },
];
