/**
 * The pictures of the scenes, as SVG. 100 units are 1 metre, feet stand on the bottom edge, and people
 * face right.
 */
import { BLUE, INK, RED, SKIN, WHITE, YELLOW } from './day';

type Step = 0 | 1 | 2;

const win = (x: number, y: number, w: number, h: number, c = '#8fb4cf') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const tyre = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r*.45}" fill="#aab6c4"/>`;
/** Two legs. Step 0 stands still, 1 and 2 are the two halves of a stride. */
const legs = (step: Step, x: number, y: number, l: number, c: string, w = 11) => {
  const [a, b] = ([[-4, 5], [-14, 15], [7, -5]] as const)[step];
  return `<path d="M${x} ${y}L${x + a} ${y+l}M${x} ${y}L${x + b} ${y+l}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
};
const kid = (step: Step | 'bow') => {
  if (step === 'bow')
    return `
  <path d="M46 78L44 116M52 78L54 116" stroke="${SKIN}" stroke-width="9" stroke-linecap="round"/><path d="M40 118h13M50 118h14" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <path d="M36 84Q36 58 56 50L74 58Q70 76 62 86Z" fill="#2f7fd6"/><rect x="30" y="34" width="34" height="30" rx="8" transform="rotate(48 47 49)" fill="${RED}"/>
  <path d="M70 60L74 84" stroke="#2f7fd6" stroke-width="9" stroke-linecap="round"/><circle cx="86" cy="60" r="16" fill="${SKIN}"/><path d="M74 48Q92 36 102 58L98 72Z" fill="${YELLOW}"/>`;
 return `${legs(step, 48, 84, 34, SKIN, 9)}
  <path d="M34 92L36 52Q48 44 62 52L64 92Z" fill="#2f7fd6"/><path d="M36 74h27l1 18H34Z" fill="#23406b"/>
  <rect x="22" y="50" width="22" height="34" rx="7" fill="${RED}"/><path d="M22 66h22" stroke="#8e0b20" stroke-width="3"/>
  <path d="M58 56L74 30L77 10" fill="none" stroke="#2f7fd6" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="77" cy="8" r="6" fill="${SKIN}"/>
  <circle cx="50" cy="33" r="17" fill="${SKIN}"/><path d="M32 31Q32 12 50 12T68 28L74 31Z" fill="${YELLOW}"/><path d="M31 30H76" stroke="#e0a800" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="36" r="2.4" fill="${INK}"/>`;};
const gran = (step: Step) => `${legs(step, 46,112,34,'#5b5470',11)}
  <path d="M28 122Q24 74 48 60Q70 62 68 84L66 122Z" fill="#8a5ba6"/><path d="M58 78L82 92" stroke="#8a5ba6" stroke-width="11" stroke-linecap="round"/><circle cx="84" cy="93" r="5" fill="${SKIN}"/>
  <circle cx="62" cy="46" r="17" fill="${SKIN}"/><path d="M46 52Q40 26 60 27Q74 27 77 38Q62 34 58 44Q54 56 46 52Z" fill="#e9edf2"/><circle cx="45" cy="38" r="8" fill="#e9edf2"/><circle cx="71" cy="47" r="2.3" fill="${INK}"/>
  <path d="M84 92L94 138" stroke="${INK}" stroke-width="5"/><rect x="86" y="104" width="36" height="28" rx="4" fill="#d9483b"/><path d="M86 114h36" stroke="#fff" stroke-width="4"/><circle cx="94" cy="140" r="7" fill="${INK}"/><circle cx="116" cy="140" r="7" fill="${INK}"/>`;
const cyclist = (step: 1 | 2) => `<g fill="none" stroke="${INK}" stroke-width="6"><circle cx="34" cy="126" r="30"/><circle cx="134" cy="126" r="30"/></g>
  <path d="M34 126L66 80H116L82 126ZM66 80L82 126M116 80L134 126M116 80L112 62H126" fill="none" stroke="#1f9d8b" stroke-width="6" stroke-linejoin="round"/><path d="M54 74h24" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
  <path d="M70 72L${step === 1 ? '104 88L88 122':'98 100L80 134'}" fill="none" stroke="#23406b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 74Q58 40 82 26L96 38Q90 60 80 76Z" fill="#ff7a59"/><path d="M88 38L118 62" stroke="#ff7a59" stroke-width="10" stroke-linecap="round"/>
  <circle cx="98" cy="16" r="14" fill="${SKIN}"/><path d="M82 15Q83 -2 99 -1Q114 0 114 13Z" fill="${WHITE}" stroke="#c4ccd6" stroke-width="2"/><circle cx="106" cy="18" r="2.2" fill="${INK}"/>`;
const cat = (step: 1 | 2 | 'sit') => step === 'sit' ? `<path d="M24 58Q20 26 38 22Q52 26 50 58Z" fill="#fff"/><path d="M24 58Q10 58 10 44" fill="none" stroke="#e58a2e" stroke-width="6" stroke-linecap="round"/><path d="M26 40Q24 28 34 24L32 44Z" fill="#e58a2e"/>
  <path d="M26 20L28 4L36 10H42L50 4L52 20Q50 32 39 32T26 20Z" fill="#fff"/><path d="M26 20L28 4L36 10L34 20Z" fill="#e58a2e"/><circle cx="34" cy="19" r="2.2" fill="${INK}"/><circle cx="45" cy="19" r="2.2" fill="${INK}"/><path d="M38 24h3" stroke="#d2566a" stroke-width="3" stroke-linecap="round"/>`
 :`<path d="M18 34L${step === 1 ? '10 56M26 36L32 56M58 36L50 56M64 34L74 56':'16 57M26 36L24 57M58 36L58 57M64 34L64 57'}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 26Q2 20 6 4" fill="none" stroke="#e58a2e" stroke-width="6" stroke-linecap="round"/><path d="M12 30Q14 20 28 21H60Q70 24 68 36Q66 42 56 42H22Q12 42 12 30Z" fill="#fff"/><path d="M24 21h20q2 12-10 12T24 21Z" fill="#e58a2e"/>
  <path d="M60 24L61 6L68 12H75L82 7L83 23Q80 34 71 34T60 24Z" fill="#fff"/><path d="M60 24L61 6L68 12L69 22Z" fill="#e58a2e"/><circle cx="74" cy="21" r="2" fill="${INK}"/>`;
const train = () => {
  let s = `<rect x="0" y="22" width="1200" height="300" rx="10" fill="#f4f1e8"/><rect x="0" y="22" width="1200" height="34" fill="#cfd5da"/><rect x="0" y="206" width="1200" height="64" fill="#e4572e"/><rect x="0" y="270" width="1200" height="10" fill="#b83c18"/>`;
 for(const x of [60,430,800]) s+=win(x,92,300,92,'#3f6480')+`<path d="M${x+100} 92v92M${x+200} 92v92" stroke="#f4f1e8" stroke-width="8"/>`;
 for(const x of [372,742,1112]) s+=`<rect x="${x}" y="76" width="46" height="200" fill="#dcd8cc"/>`+win(x+9,94,28,76,'#3f6480');
  return s + `<path d="M0 322H1200" stroke="${INK}" stroke-width="16"/>`+[110,230,970,1090].map(x=>tyre(x,338,26)).join('');
};
const trainFront = `<rect x="8" y="10" width="104" height="116" rx="16" fill="#f4f1e8"/><rect x="18" y="26" width="84" height="44" rx="6" fill="#3f6480"/><path d="M60 26v44" stroke="#f4f1e8" stroke-width="6"/><path d="M8 82H112V104H8Z" fill="#e4572e"/><circle cx="26" cy="93" r="7" fill="#fff6c9"/><circle cx="94" cy="93" r="7" fill="#fff6c9"/><rect x="18" y="126" width="84" height="12" fill="${INK}"/><rect x="42" y="13" width="36" height="9" rx="2" fill="${INK}"/>`;
const van = `<rect x="4" y="8" width="172" height="164" rx="22" fill="#e9eef2"/><path d="M4 130H176V160Q176 172 160 172H20Q4 172 4 160Z" fill="#c9d3dc"/><rect x="22" y="26" width="136" height="62" rx="10" fill="#2f4a63"/><path d="M34 80L70 34H96L58 80Z" fill="#48687f"/>
 <rect x="8" y="100" width="20" height="34" rx="5" fill="#e3172f"/><rect x="152" y="100" width="20" height="34" rx="5" fill="#e3172f"/><rect x="62" y="112" width="56" height="24" rx="3" fill="#fff" stroke="#9fb0bf" stroke-width="2"/><rect x="14" y="152" width="152" height="14" rx="6" fill="#7e8e9d"/><rect x="18" y="168" width="28" height="22" rx="6" fill="${INK}"/><rect x="134" y="168" width="28" height="22" rx="6" fill="${INK}"/>`;
const kei = `<rect x="18" y="4" width="112" height="100" rx="16" fill="#fff"/><rect x="28" y="16" width="92" height="50" rx="8" fill="#2f4a63"/><path d="M8 92Q8 78 24 76H124Q140 78 140 92V146H8Z" fill="#fff"/><path d="M8 128H140V150H8Z" fill="#c9d3dc"/><circle cx="28" cy="104" r="13" fill="#fff6c9" stroke="#c9d3dc" stroke-width="4"/><circle cx="120" cy="104" r="13" fill="#fff6c9" stroke="#c9d3dc" stroke-width="4"/><rect x="52" y="116" width="44" height="20" rx="3" fill="${YELLOW}" stroke="${INK}" stroke-width="2"/><rect x="16" y="148" width="24" height="22" rx="5" fill="${INK}"/><rect x="108" y="148" width="24" height="22" rx="5" fill="${INK}"/>`;
const house1 = `<rect x="30" y="250" width="640" height="330" fill="#fbf3e2"/><path d="M0 262L120 110H580L700 262Z" fill="#3c5a80"/><path d="M0 262H700V280H0Z" fill="#2c4563"/>${win(90,320,170,120)}${win(440,320,170,120)}<path d="M175 320v120M525 320v120" stroke="#fbf3e2" stroke-width="10"/><rect x="310" y="380" width="90" height="200" fill="#8a5a3b"/><path d="M60 470H290V480H60Z" fill="#c9bda3"/><rect x="60" y="480" width="220" height="100" fill="#e6dac0"/>`;
const house2 = `<rect x="40" y="130" width="420" height="650" fill="#e8eef2"/><rect x="20" y="104" width="460" height="34" fill="#ef7d57"/>${win(80,190,140,110)}${win(280,190,140,110)}<rect x="60" y="330" width="380" height="16" fill="#ef7d57"/><path d="M60 346H440V400H60Z" fill="#d2dde5"/>${win(80,440,140,120)}${win(280,440,140,120)}<rect x="60" y="600" width="380" height="180" fill="#2c4563"/><path d="M60 640H440M60 690H440M60 740H440" stroke="#3c5a80" stroke-width="8"/>`;
const shop = `<rect x="20" y="110" width="860" height="350" fill="#fff"/><rect x="0" y="60" width="900" height="96" fill="#1f9d8b"/><rect x="0" y="92" width="900" height="30" fill="#fff"/><rect x="50" y="190" width="800" height="250" fill="#d9f0f2"/><path d="M250 190v250M450 190v250M650 190v250" stroke="#fff" stroke-width="12"/><path d="M70 330h160M270 330h160M670 330h160" stroke="#f4a261" stroke-width="40"/><path d="M70 400h160M270 400h160M670 400h160" stroke="#e4572e" stroke-width="34"/>`;
const tree = `<path d="M145 460V280" stroke="#7a5236" stroke-width="30"/><circle cx="150" cy="150" r="130" fill="#2f8f5b"/><circle cx="80" cy="220" r="78" fill="#2f8f5b"/><circle cx="224" cy="224" r="74" fill="#267a4d"/><circle cx="110" cy="120" r="60" fill="#46a970"/>`;
const pine = `<path d="M100 560V420" stroke="#6b4a33" stroke-width="26"/><path d="M100 0L190 200H150L200 330H155L200 450H0L45 330H0L50 200H10Z" fill="#1f7450"/><path d="M100 0L10 200H50L0 330H45L0 450H70Z" fill="#2b8a60"/>`;
const pole = `<path d="M80 900V0" stroke="#9aa4ae" stroke-width="20"/><path d="M4 60H156M20 120H140" stroke="#6f7b87" stroke-width="12"/><rect x="92" y="150" width="46" height="80" rx="8" fill="#7f8b97"/>${[10,48,112,150].map(x=>`<rect x="${x-5}" y="38" width="10" height="20" fill="#fff"/>`).join('')}<path d="M80 700V600" stroke="${YELLOW}" stroke-width="22" stroke-dasharray="20 20"/><path d="M80 680V600" stroke="${INK}" stroke-width="22" stroke-dasharray="20 20"/>`;
const vending = `<rect x="0" y="0" width="100" height="184" rx="6" fill="#e3172f"/><rect x="9" y="12" width="66" height="92" fill="#eaf6fb"/>${[20,50,78].map(y=>[16,30,44,58].map((x,i)=>`<rect x="${x}" y="${y}" width="9" height="20" rx="3" fill="${['#1f9d8b','#ffc91f','#0b4ca3','#ff7a59'][(i+y)%4]}"/>`).join('')).join('')}<rect x="80" y="30" width="12" height="40" rx="3" fill="#fff"/><rect x="14" y="140" width="60" height="24" rx="4" fill="${INK}"/>`;
const mirror = `<path d="M50 330V90" stroke="#f39800" stroke-width="12"/><circle cx="50" cy="54" r="50" fill="#f39800"/><circle cx="50" cy="54" r="40" fill="#cfe3f1"/><path d="M12 62Q50 46 88 62Q80 94 50 94T12 62Z" fill="#6f777e"/><path d="M50 56V92" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/>`;
const crossSign = `<path d="M50 320V96" stroke="#9aa4ae" stroke-width="8"/><path d="M50 3L97 38V97H3V38Z" fill="${BLUE}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M50 22L88 88H12Z" fill="#fff"/><g fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><path d="M51 53L49 66 57 73 59 82M49 66L44 74 38 81M51 54L42 60 40 67M51 54L58 62 63 63"/></g><circle cx="52" cy="44" r="4.8" fill="${INK}"/>`;
/** A crossing warning post; `lit` says which of its two lamps is on. */
const post = (lit: 0 | 1 | 2) => {
  const bar = (r: number) => `<g transform="rotate(${r} 60 50)"><rect x="-2" y="40" width="124" height="20" fill="${YELLOW}"/><path d="M8 40h18v20H8zM44 40h12v20H44zM64 40h12v20H64zM94 40h18v20H94z" fill="${INK}"/></g>`;
  const lamp = (x: number, on: boolean) => `<circle cx="${x}" cy="118" r="17" fill="${INK}"/><circle cx="${x}" cy="118" r="11" fill="${on?'#ff2a3c':'#5e1420'}"/>`;
 return `<path d="M60 330V20" stroke="${YELLOW}" stroke-width="14" stroke-dasharray="24 24"/><path d="M60 306V20" stroke="${INK}" stroke-width="14" stroke-dasharray="24 24"/>${bar(28)}${bar(-28)}<path d="M26 118H94" stroke="${INK}" stroke-width="7"/>${lamp(26,lit === 1)}${lamp(94,lit === 2)}<rect x="40" y="240" width="40" height="44" rx="4" fill="#e9eef2"/>`;
};
const lampPost = `<path d="M20 600V40Q20 14 50 14H110" fill="none" stroke="#7f8b97" stroke-width="14"/><path d="M80 10H150L140 34H90Z" fill="#5a6672"/>`;
const cloud = `<g fill="#fff"><path d="M40 300Q-10 230 70 200Q60 110 160 110Q190 10 300 30Q400 -10 440 90Q540 80 550 170Q640 180 620 260Q640 290 610 300Z"/></g><path d="M40 300Q30 250 110 250Q170 200 250 240Q330 190 420 240Q520 210 560 262Q610 262 610 300Z" fill="#dcecf7"/>`;

export type Sprite = {
  width: number;
  height: number;
  svg: string;
  /** The windows that light up after dark: x, y, width and height. */
  lights?: [number, number, number, number][];
};

const sprite = (width: number, height: number, svg: string, lights?: Sprite['lights']): Sprite =>
  ({ width, height, svg, lights });
const rider = (step: 1 | 2) => sprite(166, 158, `<g transform="translate(0 2)">${cyclist(step)}</g>`);

export const sprites = {
  kid0: sprite(100, 122, kid(0)),
  kid1: sprite(100, 122, kid(1)),
  kid2: sprite(100, 122, kid(2)),
  kidBow: sprite(110, 122, kid('bow')),
  gran0: sprite(126, 150, gran(0)),
  gran1: sprite(126, 150, gran(1)),
  gran2: sprite(126, 150, gran(2)),
  cyclist1: rider(1),
  cyclist2: rider(2),
  cat1: sprite(90, 60, cat(1)),
  cat2: sprite(90, 60, cat(2)),
  catSit: sprite(62, 60, cat('sit')),
  train: sprite(1200, 366, train()),
  van: sprite(180, 192, van),
  kei: sprite(148, 172, kei),
  house1: sprite(700, 580, house1, [[90, 320, 170, 120], [440, 320, 170, 120]]),
  house2: sprite(500, 780, house2, [[80, 190, 140, 110], [280, 440, 140, 120]]),
  shop: sprite(900, 460, shop, [
    [50, 190, 194, 250], [256, 190, 188, 250], [456, 190, 188, 250], [656, 190, 194, 250],
  ]),
  tree: sprite(300, 460, tree),
  pine: sprite(200, 560, pine),
  pole: sprite(160, 900, pole),
  vending: sprite(100, 184, vending, [[9, 12, 66, 92]]),
  mirror: sprite(100, 330, mirror),
  crossSign: sprite(100, 320, crossSign),
  post0: sprite(120, 330, post(0)),
  post1: sprite(120, 330, post(1)),
  post2: sprite(120, 330, post(2)),
  lamp: sprite(160, 600, lampPost, [[90, 34, 50, 10]]),
  cloud: sprite(630, 300, cloud),
} satisfies Record<string, Sprite>;

export type SpriteName = keyof typeof sprites;

/** Who is met at each question, by its id, framed to stand under the lanterns. */
export const cast: Record<string, { viewBox: string; svg: string }> = {
  'railway-crossing': { viewBox: '0 0 120 140', svg: trainFront },
  'stopping-near-intersection': { viewBox: '0 -8 168 170', svg: cyclist(2) },
  'pedestrian-at-crosswalk': { viewBox: '12 0 80 124', svg: kid(0) },
  'stopped-car-at-crosswalk': { viewBox: '18 20 110 130', svg: gran(0) },
  'unmarked-road-speed-limit': { viewBox: '0 -2 64 64', svg: cat('sit') },
};
