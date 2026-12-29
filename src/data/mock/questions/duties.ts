import type { MockQuestion } from '../topics.ts';

export const duties: MockQuestion[] = [
  {
    id: 'duties-little-alcohol',
    topic: 'duties',
    answer: false,
    basis: [
      { source: 'act', article: '65', paragraph: 1 },
      { source: 'act', article: '117-2-2', paragraph: 1 },
      { source: 'act', article: '117-2', paragraph: 1 },
      { source: 'order', article: '44-3' },
    ],
    statement: {
      en: 'You have drunk one small beer. Your breath contains 0.10 mg of alcohol per litre, which is less than the 0.15 mg set as the level for penalties. You may drive.',
      ja: '小さなグラスでビールを1杯飲みました。呼気1リットル中のアルコールは0.10ミリグラムで、罰則の基準と\u2060して定められた0.15ミリグラムより少ない量です。この場合は、運転してもかまいません。',
    },
    explanation: {
      en: 'Driving after drinking is prohibited even below that level. The figure only decides when a certain penalty applies, and a driver who may not be able to drive normally because of alcohol can be punished at any level.',
      ja: 'この基準より少なくても、酒気を帯びて運転する\u2060ことは禁止されています。基準の値は、罰則の適用に関する\u2060ものです。アルコールの影響で正常な運転ができない\u2060おそれがあれば、値にかかわらず処罰の対象になります。',
    },
  },
  {
    id: 'duties-drunk-driver-passenger',
    topic: 'duties',
    answer: false,
    basis: [
      { source: 'act', article: '65', paragraph: 4 },
      { source: 'act', article: '65', paragraph: 2 },
    ],
    statement: {
      en: 'You know that a friend has been drinking. You ask him to drive you home in his car, and you ride with him. He breaks the law, but you do not, because you are only a passenger.',
      ja: '友人が酒を飲んだことを知りながら、その友人の車で家まで送って\u2060ほしいと頼み、同乗しました。違反になるのは運転した友人で、同乗しただけの自分は違反になりません。',
    },
    explanation: {
      en: 'Asking a driver who you know has been drinking to take you, and riding along, is prohibited for the passenger too. So is lending a car to someone who has been drinking and may drive it.',
      ja: '運転者が酒気を帯びていると知りながら、自分を乗せて運転するように頼んで同乗する\u2060ことは、同乗者の違反にもなります。酒気を帯びていて運転する\u2060おそれがある人に、車を貸すことも禁止されています。',
    },
  },
  {
    id: 'duties-phone-in-holder',
    topic: 'duties',
    answer: false,
    basis: [{ source: 'act', article: '71' }],
    statement: {
      en: 'You are driving an ordinary car yourself, and your smartphone is in a holder on the dashboard. You do not touch the phone, so you can keep watching a video on it while the car is moving.',
      ja: '乗用車を自分で運転していて、スマートフォンはダッシュボードのホルダーに固定してあります。手で触れる\u2060ことはないので、走行中に画面の動画を見続ける\u2060ことができます。',
    },
    explanation: {
      en: 'While the car is moving, you must not keep your eyes on a screen, whether the phone is in a holder or in your hand. Stop in a safe place first.',
      ja: '走行中は、ホルダーに固定した画面でも、手に持った画面でも、じっと見てはいけません。見る必要がある\u2060ときは、安全な場所に止まってからにします。',
    },
  },
  {
    id: 'duties-rear-seat-belt',
    topic: 'duties',
    answer: true,
    basis: [{ source: 'act', article: '71-3', paragraph: 2 }],
    statement: {
      en: 'A healthy adult is sitting in the back of your car, and the seat has a seat belt. The driver must make sure that this passenger wears it, on ordinary roads as well as on expressways.',
      ja: '乗用車の後部座席に、健康な大人が乗っています。座席にはシートベルトがあります。運転者は、高速道路だけでなく一般\u2060道路でも、この人にシートベルトを着用させ\u200bなければなりません。',
    },
    explanation: {
      en: 'The duty covers every seat that has to have a belt, on every road. There are exceptions, for example when a belt would be bad for the passenger\'s health.',
      ja: 'この義務は、シートベルトの備え付けが必要なすべての座席にあり、道路の種類を問いません。病気などのため着用が適当でない場合などは、例外と\u2060されています。',
    },
  },
  {
    id: 'duties-child-on-lap',
    topic: 'duties',
    answer: false,
    basis: [
      { source: 'act', article: '71-3', paragraph: 3 },
      { source: 'act', article: '14', paragraph: 3 },
    ],
    statement: {
      en: 'You are driving a friend and her healthy two-year-old in your own car, which has room for a child seat. The trip takes 10 minutes. If the friend holds the child on her lap, no child seat is needed.',
      ja: 'チャイルドシートを取り付けられる自分の車に、友人と、その健康な2歳の子供を乗せて運転します。移動は10分です。友人が子供を膝の上で抱く場合、チャイルドシートは必要ありません。',
    },
    explanation: {
      en: 'The driver must normally have children under 6 use a child seat that suits their size, however short the trip. In a crash, an adult cannot hold on to a child.',
      ja: '運転者は、原則として、6歳未満の子供に、体格に合ったチャイルドシートを使用させ\u200bなければなりません。短い移動でも同じです。衝突した\u2060とき、大人の腕で子供を支える\u2060ことはできません。',
    },
  },
  {
    id: 'duties-licence-photo',
    topic: 'duties',
    answer: false,
    basis: [
      { source: 'act', article: '95', paragraph: 1 },
      { source: 'act', article: '95-2', paragraph: 7 },
    ],
    statement: {
      en: 'You have a Japanese licence but left it at home. You are also not carrying a My Number card with your licence data. To drive, it is enough to have a photo of your licence on your phone.',
      ja: '日本の運転免許証を家に忘れてきました。免許の情報を記録したマイナンバーカードも持っていません。運転するには、スマートフォンに免許証の写真があれば十分です。',
    },
    explanation: {
      en: 'You must carry the licence itself when you drive, or a My Number card on which your licence data has been recorded. A photo does not replace either.',
      ja: '運転する\u2060ときは、免許証その\u2060ものか、免許の情報を記録したマイナンバーカードを携帯し\u200bなければなりません。写真は、その代わりになりません。',
    },
  },
  {
    id: 'duties-minor-accident',
    topic: 'duties',
    answer: true,
    basis: [
      { source: 'act', article: '72', paragraph: 1 },
      { source: 'act', article: '67', paragraph: 2 },
    ],
    statement: {
      en: 'Your car scrapes a parked car in a narrow street. Nobody is hurt, and the owner says that you can settle it between yourselves. You must still report the accident to the police at once.',
      ja: '狭い道で、止まっていた車に自分の車をこすってしまいました。けが\u2060人はなく、相手は当事者だけで解決しようと言っています。それでも、すぐに警察官に事故を報告し\u200bなければなりません。',
    },
    explanation: {
      en: 'Every accident that injures someone or damages property has to be reported, even a small one. Stop at once, help anyone who is hurt, and prevent further danger.',
      ja: '人のけがや物の損壊がある事故は、小さな\u2060ものでも報告が必要です。まず直ちに車を止め、けが\u2060人がいれば救護し、道路の危険を防ぐ措置をとります。',
    },
  },
  {
    id: 'duties-medicine',
    topic: 'duties',
    answer: true,
    basis: [{ source: 'act', article: '66' }],
    statement: {
      en: 'You have taken a cold medicine, and it is making you so sleepy that you may not be able to drive normally. Driving in this state is against the law, even though you have not drunk any alcohol.',
      ja: '風邪薬を飲んだところ、強い眠気が出て、正常な運転ができない\u2060おそれがあります。酒を飲んでいなくても、この状態で運転する\u2060ことは法律で禁止されています。',
    },
    explanation: {
      en: 'You must not drive when tiredness, illness, medicine or anything else may keep you from driving normally. Rest, or travel another way.',
      ja: '過労、病気、薬の影響などで正常な運転ができない\u2060おそれがある\u2060ときは、運転してはいけません。休むか、ほかの方法で移動します。',
    },
  },
  {
    id: 'duties-beginner-mark',
    topic: 'duties',
    answer: true,
    basis: [
      { source: 'act', article: '71-5', paragraph: 2 },
      { source: 'order', article: '26-4', paragraph: 2 },
    ],
    statement: {
      en: 'A 35-year-old lived in another country for 3 years and held its car licence the whole time. While it was still valid, she converted it to a Japanese ordinary licence, her first in Japan, last month. She may drive an ordinary car here without a beginner mark.',
      ja: '35歳の人が、外国に3年間住み、その間ずっとその国の普通車の免許を持っていました。先月、その免許が有効なうちに日本の普通免許に切り替えました。日本の免許を持つのは初めてです。この人は、初心者マークを付けずに普通自動車を運転してもかまいません。',
    },
    explanation: {
      en: 'A driver must normally show the mark for the first year with an ordinary licence. You are exempt if you held a matching foreign licence within the 6 months before, and spent at least a year in total in that country while you held it.',
      ja: '普通免許を受けて1年未満の人は、原則と\u2060して初心者マークを付けます。ただし、日本の免許を受ける前の6か\u2060月以内に、同じ種類の車の外国免許を持っていて、その免許を持ちながらその国に通算1年以上滞在していた人は免除されます。',
    },
  },
];
