/**
 * The pictures of the scenes, as SVG. 100 units are 1 metre, feet stand on the bottom edge, and people
 * face right.
 */
import { BLUE, INK, RED, SKIN, WHITE, YELLOW } from './day';
import type { SceneId } from '../data/questions';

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

// ---- How each of them takes your answer ----

const arm = (d: string, c: string, w = 10) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** The schoolchild back on the kerb: leaning away, both hands up in front. */
const kidStop = `${arm('M48 84L38 116M50 84L58 116', SKIN, 9)}${arm('M36 119H46M56 119H67', INK, 6)}
  <path d="M34 92L30 54Q40 44 56 50L64 92Z" fill="#2f7fd6"/><path d="M34 74h27l3 18H34Z" fill="#23406b"/><rect x="16" y="52" width="22" height="34" rx="7" fill="${RED}" transform="rotate(-6 27 69)"/>
  ${arm('M52 58L70 62L78 46M50 62L66 72L80 62', '#2f7fd6', 9)}<circle cx="79" cy="42" r="6" fill="${SKIN}"/><circle cx="83" cy="59" r="6" fill="${SKIN}"/>
  <circle cx="42" cy="33" r="17" fill="${SKIN}"/><path d="M22 28Q24 8 42 9T61 25L66 28Z" fill="${YELLOW}"/><path d="M22 27H68" stroke="#e0a800" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="35" r="3" fill="${INK}"/><ellipse cx="53" cy="43" rx="3" ry="4" fill="#8e3b2c"/>`;
/** The grandmother stopped short, a hand to her chest; or raising it in thanks. */
const granStill = (thanks: boolean) => `${arm('M46 112L42 146M46 112L52 146', '#5b5470', 11)}
  <path d="M26 122Q22 74 ${thanks ? '46 60Q68 62 66 84' : '42 60Q64 60 64 84'}L64 122Z" fill="#8a5ba6"/>
  <circle cx="${thanks ? 60 : 54}" cy="44" r="17" fill="${SKIN}"/><g transform="translate(${thanks ? -2 : -8} -2)"><path d="M46 52Q40 26 60 27Q74 27 77 38Q62 34 58 44Q54 56 46 52Z" fill="#e9edf2"/><circle cx="45" cy="38" r="8" fill="#e9edf2"/></g>
  ${thanks
    ? `<path d="M65 43q3-4 6 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M66 52q4 3 7-1" fill="none" stroke="#8e3b2c" stroke-width="2.6" stroke-linecap="round"/>${arm('M54 78L76 66L82 40', '#8a5ba6', 11)}<circle cx="83" cy="34" r="6.5" fill="${SKIN}"/>`
    : `<circle cx="63" cy="44" r="3" fill="${INK}"/><ellipse cx="65" cy="53" rx="3" ry="4" fill="#8e3b2c"/>${arm('M46 80L64 92L62 76', '#8a5ba6', 11)}<circle cx="62" cy="73" r="6" fill="${SKIN}"/>`}
  <path d="M84 92L94 138" stroke="${INK}" stroke-width="5"/><rect x="86" y="104" width="36" height="28" rx="4" fill="#d9483b"/><path d="M86 114h36" stroke="#fff" stroke-width="4"/><circle cx="94" cy="140" r="7" fill="${INK}"/><circle cx="116" cy="140" r="7" fill="${INK}"/>`;
const mikan = `<circle cx="20" cy="22" r="17" fill="#f58a1f"/><circle cx="14" cy="16" r="5" fill="#ffb35c"/><path d="M20 6q8-6 12 0q-6 5-12 0Z" fill="#2f8f5b"/>`;
/** The cyclist with a foot down: braking hard, or waving. */
const cyclistStill = (wave: boolean) => `<g fill="none" stroke="${INK}" stroke-width="6"><circle cx="34" cy="126" r="30"/><circle cx="134" cy="126" r="30"/></g>
  <path d="M34 126L66 80H116L82 126ZM66 80L82 126M116 80L134 126M116 80L112 62H126" fill="none" stroke="#1f9d8b" stroke-width="6" stroke-linejoin="round"/><path d="M54 74h24" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
  ${arm('M72 74L84 112L80 152', '#23406b', 13)}${arm('M78 155H94', INK, 8)}
  ${wave
    ? `<path d="M60 76Q60 40 82 26L98 38Q90 62 80 78Z" fill="#ff7a59"/>${arm('M90 42L116 62', '#ff7a59')}${arm('M80 40L62 22L70 0', '#ff7a59')}<circle cx="71" cy="-5" r="6.5" fill="${SKIN}"/><circle cx="96" cy="14" r="14" fill="${SKIN}"/><path d="M80 13Q81 -4 97 -3Q112 -2 112 11Z" fill="${WHITE}" stroke="#c4ccd6" stroke-width="2"/><path d="M101 15q3-4 6 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
    : `<path d="M54 78Q46 44 68 28L86 36Q84 60 76 80Z" fill="#ff7a59"/>${arm('M74 42L98 50L120 60M70 48L96 58L118 62', '#ff7a59')}<circle cx="80" cy="12" r="14" fill="${SKIN}"/><path d="M64 11Q65 -6 81 -5Q96 -4 96 9Z" fill="${WHITE}" stroke="#c4ccd6" stroke-width="2"/><circle cx="87" cy="14" r="2.8" fill="${INK}"/><ellipse cx="88" cy="22" rx="2.6" ry="3.4" fill="#8e3b2c"/>`}`;
/** The cat with its back up and its tail like a brush. */
const catPuff = `<path d="M22 56V40M32 56V38M58 56V38M67 56V40" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M18 34Q2 28 6 2Q20 0 22 14Q24 24 24 30Z" fill="#e58a2e"/><path d="M14 40Q14 12 42 8Q66 10 72 34Q68 44 56 42Q44 32 30 42Q18 46 14 40Z" fill="#fff"/><path d="M26 16Q36 6 50 9Q52 24 38 24T26 16Z" fill="#e58a2e"/><path d="M18 26l-5-5M28 13l-2-7M42 8l1-7M56 13l5-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 32L59 15L68 21H76L84 14L85 32Q82 44 72 44T60 32Z" fill="#fff"/><path d="M60 32L59 15L68 21L69 31Z" fill="#e58a2e"/><circle cx="68" cy="31" r="3.4" fill="${INK}"/><circle cx="78" cy="31" r="3.4" fill="${INK}"/><ellipse cx="73" cy="39" rx="2.6" ry="2.2" fill="#d2566a"/>`;

const head = (cap: string, face: string) => `<circle cx="0" cy="0" r="15" fill="${SKIN}"/>${cap}${face}`;
const happy = `<path d="M3 -1q3-4 6 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M3 7q4 3 7-1" fill="none" stroke="#8e3b2c" stroke-width="2.4" stroke-linecap="round"/>`;
const startled = `<circle cx="7" cy="0" r="3" fill="${INK}"/><ellipse cx="8" cy="9" rx="3" ry="4" fill="#8e3b2c"/>`;
const guardCap = `<path d="M-15 -4Q-15 -19 1 -19Q15 -18 16 -5Z" fill="#23406b"/><path d="M-15 -5H22" stroke="#12233f" stroke-width="4" stroke-linecap="round"/><path d="M-14 -9H15" stroke="${YELLOW}" stroke-width="3"/>`;
/** The first car, seen from the side with the driver at the window, and the last one with its guard. */
const trainEnd = (kind: 'driver' | 'guard') => {
  const front = kind === 'driver';
  const body = `<path d="M0 32Q0 22 10 22H1130Q1168 24 1186 96L1200 206V322H0Z" fill="#f4f1e8"/><path d="M0 22H1130Q1146 24 1158 56H0Z" fill="#cfd5da"/><path d="M0 206H1200V270H0Z" fill="#e4572e"/><rect x="0" y="270" width="1200" height="10" fill="#b83c18"/>`;
  const doors = [340, 710].map((x) => `<rect x="${x}" y="76" width="46" height="200" fill="#dcd8cc"/>${win(x + 9, 94, 28, 76, '#3f6480')}`).join('');
  const windows = [60, 430, 790].map((x) => `${win(x, 92, 250, 92, '#3f6480')}<path d="M${x + 83} 92v92M${x + 166} 92v92" stroke="#f4f1e8" stroke-width="8"/>`).join('');
  const cab = `<path d="M1072 88H1140Q1158 92 1166 150V184H1072Z" fill="#8fc3dd"/>`;
  const one = `<g transform="translate(1112 136) scale(1.5)"><path d="M-20 32V20Q0 8 20 20V32Z" fill="#23406b"/>${head(guardCap, front ? startled : happy)}</g>`;
  const wheels = `<path d="M0 322H1200" stroke="${INK}" stroke-width="16"/>${[110, 230, 970, 1090].map((x) => tyre(x, 338, 26)).join('')}`;
  const lamp = `<circle cx="1184" cy="238" r="12" fill="${front ? '#fff6c9' : '#ff2a3c'}"/>`;
  const wave = front ? '' : `${arm('M1128 176L1160 150L1172 96', '#23406b', 18)}<circle cx="1174" cy="84" r="13" fill="#fff"/>`;
  return `${body}${windows}${doors}${cab}${one}<path d="M1066 188H1172" stroke="#b9b4a6" stroke-width="8"/>${wave}${wheels}${lamp}`;
};

/** The noodle shop's scooter: a tray of bowls hangs from springs over the back wheel. */
const scooter = (mood: 'ride' | 'stop' | 'wave') => {
  const lean = mood === 'stop' ? -7 : 0;
  const bowl = (y: number) => `<path d="M18 ${y}H62Q60 ${y + 17} 48 ${y + 18}H32Q20 ${y + 17} 18 ${y}Z" fill="#c8102e"/><path d="M18 ${y}H62" stroke="#fff" stroke-width="4"/>`;
  return `<circle cx="42" cy="148" r="22" fill="${INK}"/><circle cx="42" cy="148" r="10" fill="#aab6c4"/><circle cx="162" cy="148" r="22" fill="${INK}"/><circle cx="162" cy="148" r="10" fill="#aab6c4"/>
  <path d="M20 118Q24 100 50 100H88L98 132H132L142 78H156L166 122Q148 122 140 142H64Q60 118 20 124Z" fill="#fff"/><path d="M20 118Q24 100 50 100H88L92 112H30Z" fill="#1f9d8b"/><path d="M142 78H156L160 98H138Z" fill="#1f9d8b"/>
  <path d="M136 74L150 66" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="158" cy="88" r="8" fill="#fff6c9"/><rect x="66" y="90" width="40" height="11" rx="5" fill="${INK}"/>
  <path d="M40 104V18H12M40 18H70" fill="none" stroke="#7f8b97" stroke-width="6"/><g transform="rotate(${mood === 'stop' ? 14 : 0} 40 20)"><path d="M40 18v14" stroke="#7f8b97" stroke-width="8" stroke-dasharray="3 2"/><path d="M12 34H68M12 34V88M68 34V88" stroke="#a5713f" stroke-width="5"/><rect x="8" y="84" width="64" height="8" rx="2" fill="#a5713f"/>${bowl(64)}${bowl(44)}</g>
  <g transform="rotate(${lean} 86 96)">${arm(mood === 'ride' ? 'M86 88L118 92L114 126' : 'M86 88L112 100L104 164', '#23406b', 14)}${mood === 'ride' ? '' : arm('M102 166H118', INK, 8)}
  <path d="M70 94Q68 54 90 44L106 54Q106 76 98 94Z" fill="#fff"/><path d="M84 60H106L102 94H76Z" fill="#23406b"/>
  ${mood === 'wave' ? `${arm('M100 58L138 72', '#fff', 11)}${arm('M88 56L74 34L84 10', '#fff', 11)}<circle cx="85" cy="4" r="7" fill="${SKIN}"/>` : arm('M98 58L138 72', '#fff', 11)}
  <g transform="translate(104 30)">${head(`<path d="M-17 2Q-18 -19 1 -19Q17 -18 17 -3L8 -6Q-6 -8 -8 6Z" fill="${WHITE}" stroke="#c4ccd6" stroke-width="2"/><path d="M-16 -7Q0 -13 16 -7" fill="none" stroke="${RED}" stroke-width="5"/>`, mood === 'stop' ? startled : happy)}</g></g>`;
};
const bowl = `<path d="M4 14H56Q54 36 40 38H20Q6 36 4 14Z" fill="#c8102e"/><ellipse cx="30" cy="14" rx="26" ry="6" fill="#f2d38b"/><path d="M12 14q6-14 14-4t16-6" fill="none" stroke="#fff0c2" stroke-width="4" stroke-linecap="round"/><path d="M4 14H56" stroke="#fff" stroke-width="3"/>`;

/** The six-armed star that ambulances carry. */
const star = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})" fill="#1259b8">${[0, 60, 120].map((a) => `<rect x="${-r}" y="${-r * 0.3}" width="${2 * r}" height="${r * 0.6}" transform="rotate(${a})"/>`).join('')}</g>`;
const lamps = (lit: boolean) => `<rect x="34" y="4" width="50" height="18" rx="6" fill="${lit ? '#ff2a3c' : '#a01226'}"/><rect x="116" y="4" width="50" height="18" rx="6" fill="${lit ? '#a01226' : '#ff2a3c'}"/><rect x="84" y="9" width="32" height="12" fill="#dfe5ea"/>`;
const ambulanceFront = (lit: boolean) => `${lamps(lit)}<path d="M14 40Q16 20 36 20H164Q184 20 186 40L194 120V206H6V120Z" fill="#fff"/><path d="M26 46Q28 36 40 36H160Q172 36 174 46L182 108H18Z" fill="#2f4a63"/><path d="M40 102L66 40H96L62 102Z" fill="#48687f"/>
  <circle cx="128" cy="78" r="13" fill="${SKIN}"/><path d="M114 74Q115 60 128 60T142 74Z" fill="#fff"/><path d="M108 108Q110 92 128 92T148 108Z" fill="#7fb2dd"/>
  <path d="M6 122H194V142H6Z" fill="${RED}"/>${star(100, 132, 15)}<circle cx="34" cy="166" r="14" fill="#fff6c9" stroke="#c9d3dc" stroke-width="4"/><circle cx="166" cy="166" r="14" fill="#fff6c9" stroke="#c9d3dc" stroke-width="4"/><rect x="64" y="156" width="72" height="22" rx="4" fill="#c9d3dc"/><rect x="6" y="190" width="188" height="16" fill="#c9d3dc"/><rect x="18" y="204" width="32" height="22" rx="6" fill="${INK}"/><rect x="150" y="204" width="32" height="22" rx="6" fill="${INK}"/>`;
const ambulanceBack = (lit: boolean) => `${lamps(lit)}<path d="M6 40Q6 20 26 20H174Q194 20 194 40V206H6Z" fill="#fff"/><path d="M100 24V196" stroke="#c9d3dc" stroke-width="4"/><rect x="22" y="40" width="68" height="54" rx="6" fill="#2f4a63"/><rect x="110" y="40" width="68" height="54" rx="6" fill="#2f4a63"/><path d="M30 88L52 46H70L46 88ZM118 88L140 46H158L134 88Z" fill="#48687f"/>
  <path d="M6 108H194V130H6Z" fill="${RED}"/>${star(55, 158, 19)}${star(145, 158, 19)}<rect x="8" y="134" width="14" height="38" rx="4" fill="#e3172f"/><rect x="178" y="134" width="14" height="38" rx="4" fill="#e3172f"/><rect x="6" y="190" width="188" height="16" fill="#c9d3dc"/><rect x="18" y="204" width="32" height="22" rx="6" fill="${INK}"/><rect x="150" y="204" width="32" height="22" rx="6" fill="${INK}"/>`;

/** The man in the new suit: waiting, raising his hat, or wet through. */
const suit = (mood: 'wait' | 'bow' | 'wet') => {
  const cloth = mood === 'wet' ? '#8a9db3' : '#e9dcc0';
  const shade = mood === 'wet' ? '#6f8299' : '#cdbb95';
  const hat = (x: number, y: number, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-24 0H24" stroke="${shade}" stroke-width="6" stroke-linecap="round"/><path d="M-15 -1Q-15 -20 0 -18Q15 -20 15 -1Z" fill="${cloth}"/><path d="M-15 -4H15" stroke="${RED}" stroke-width="5"/></g>`;
  const legsOf = `${arm('M50 104L46 160M56 104L62 160', shade, 14)}${arm('M44 164H56M60 164H74', '#7a4a2b', 8)}`;
  if (mood === 'bow') return `${legsOf}<path d="M36 112Q36 74 58 54L82 70Q76 96 66 112Z" fill="${cloth}"/>${arm('M66 68L92 84L104 66', cloth, 11)}<circle cx="105" cy="62" r="6" fill="${SKIN}"/>${hat(112, 52, 50)}
    <g transform="translate(86 50) rotate(24)">${head(`<path d="M-15 -1Q-16 -17 1 -16Q14 -15 14 -5Q0 -10 -6 -1Z" fill="#3b2a20"/>`, happy)}</g>`;
  const wet = mood === 'wet';
  return `${legsOf}<path d="M34 112Q32 66 46 56H64Q76 64 72 112Z" fill="${cloth}"/><path d="M54 56L62 56L60 82Z" fill="#fff"/><path d="M59 58L61 80L57 84L55 78Z" fill="${RED}"/>
    ${wet ? `${arm('M42 66L22 84L6 76M66 66L86 84L104 76', cloth, 11)}<circle cx="3" cy="75" r="6" fill="${SKIN}"/><circle cx="107" cy="75" r="6" fill="${SKIN}"/>` : `${arm('M44 66L38 92L50 104', cloth, 11)}${arm('M64 64L74 84L60 78', cloth, 11)}<circle cx="59" cy="76" r="5.5" fill="${SKIN}"/>`}
    <g transform="translate(58 38)">${head('', wet ? `<path d="M1 0h7M1 10q5-5 9 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>` : happy)}</g>${hat(56, 28, wet ? 8 : 0)}
    ${wet ? `<path d="M8 84q-5 9 0 12q5-3 0-12ZM102 86q-5 9 0 12q5-3 0-12ZM34 26q-5 9 0 12q5-3 0-12ZM82 30q-5 9 0 12q5-3 0-12ZM40 118q-5 9 0 12q5-3 0-12ZM74 120q-5 9 0 12q5-3 0-12Z" fill="#5db4e8" stroke="#fff" stroke-width="1.5"/><ellipse cx="54" cy="169" rx="42" ry="5" fill="#9ed4f2"/>` : ''}`;
};
const splash = `<path d="M8 200Q-4 150 14 118Q4 84 30 88Q34 40 64 56Q78 6 104 40Q134 8 146 58Q180 46 178 92Q204 96 194 134Q210 160 200 200Z" fill="#8fd0f3"/><path d="M32 200Q24 158 44 142Q42 106 68 112Q82 66 106 96Q132 74 138 114Q166 112 160 146Q182 164 174 200Z" fill="#d9f1fc"/>${[[12, 66, 8], [40, 26, 7], [84, 12, 5], [128, 14, 8], [176, 30, 7], [200, 66, 6], [150, 4, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b5e1f8" stroke="#fff" stroke-width="2"/>`).join('')}`;

const strokes = (x: number, y: number, size: number, d: string) =>
  `<path transform="translate(${x} ${y}) scale(${size / 100})" d="${d}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="square"/>`;
/** 止まれ, drawn, so that it needs no font. */
const tomare = [
  'M52 12V84M52 44H84M24 40V84M8 86H94',
  'M16 24H84M20 46H80M52 8V66Q52 88 34 88Q16 87 17 75Q20 62 40 64Q64 68 84 84',
  'M30 8V94M10 28H32L10 72M32 46Q48 22 62 24Q74 28 68 54Q64 82 74 84Q84 84 92 70',
];
const stopSign = `<path d="M60 330V60" stroke="#9aa4ae" stroke-width="8"/><path d="M8 6H112Q120 8 116 16L66 101Q60 108 54 101L4 16Q0 8 8 6Z" fill="#fff"/><path d="M13 11H107Q111 12 109 17L63 95Q60 99 57 95L11 17Q9 12 13 11Z" fill="#d7142e"/>${tomare.map((d, i) => strokes(23.5 + i * 25, 24, 23, d)).join('')}`;
const wall = `<rect x="0" y="16" width="420" height="184" fill="#b9b6ab"/><rect x="-0" y="0" width="420" height="20" fill="#8f8c82"/><path d="M0 62H420M0 108H420M0 154H420M70 20V62M210 20V62M350 20V62M0 62V108M140 62V108M280 62V108M70 108V154M210 108V154M350 108V154M140 154V200M280 154V200" stroke="#9c998e" stroke-width="4"/><path d="M0 0Q30 -26 60 -4Q96 -34 130 -4Q170 -30 206 -2Q250 -34 284 -4Q330 -28 360 -4Q396 -24 420 0V22H0Z" fill="#2f8f5b"/>`;
/** What a wrong answer puts over the head of whoever it startled. */
const alert = `<path d="M50 0L62 22L86 12L80 38L100 50L80 62L86 88L62 78L50 100L38 78L14 88L20 62L0 50L20 38L14 12L38 22Z" fill="${YELLOW}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M50 26V56" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><circle cx="50" cy="74" r="7" fill="${INK}"/>`;
/** And a right one, over the head of whoever is pleased. */
const cheer = `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M42 66V32L68 26V58" fill="none" stroke="#1f9d8b" stroke-width="7" stroke-linejoin="round"/><circle cx="35" cy="67" r="9" fill="#1f9d8b"/><circle cx="61" cy="60" r="9" fill="#1f9d8b"/>`;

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
  kidStop: sprite(100, 122, kidStop),
  granStop: sprite(126, 150, granStill(false)),
  granThanks: sprite(126, 150, granStill(true)),
  mikan: sprite(40, 40, mikan),
  cyclistStop: sprite(166, 170, `<g transform="translate(0 12)">${cyclistStill(false)}</g>`),
  cyclistWave: sprite(166, 170, `<g transform="translate(0 12)">${cyclistStill(true)}</g>`),
  catPuff: sprite(90, 60, catPuff),
  scooterRide: sprite(190, 172, scooter('ride')),
  scooterStop: sprite(190, 172, scooter('stop')),
  scooterWave: sprite(190, 172, scooter('wave')),
  bowl: sprite(60, 40, bowl),
  ambulanceFront1: sprite(200, 228, ambulanceFront(true)),
  ambulanceFront2: sprite(200, 228, ambulanceFront(false)),
  ambulance1: sprite(200, 228, ambulanceBack(true)),
  ambulance2: sprite(200, 228, ambulanceBack(false)),
  suit: sprite(120, 172, suit('wait')),
  suitBow: sprite(140, 172, suit('bow')),
  suitWet: sprite(120, 174, suit('wet')),
  splash: sprite(210, 200, splash),
  stopSign: sprite(120, 330, stopSign),
  wall: sprite(420, 200, wall),
  alert: sprite(100, 100, alert),
  cheer: sprite(100, 100, cheer),
  train: sprite(1200, 366, train()),
  trainDriver: sprite(1200, 366, trainEnd('driver')),
  trainGuard: sprite(1200, 366, trainEnd('guard')),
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

/** The one met in each scene, framed to stand under the lanterns. */
export const cast: Record<SceneId, { viewBox: string; svg: string }> = {
  train: { viewBox: '0 0 120 140', svg: trainFront },
  cyclist: { viewBox: '0 -8 168 170', svg: cyclist(2) },
  child: { viewBox: '12 0 80 124', svg: kid(0) },
  van: { viewBox: '18 20 110 130', svg: gran(0) },
  cat: { viewBox: '0 -2 64 64', svg: cat('sit') },
  noodles: { viewBox: '4 0 184 172', svg: scooter('ride') },
  ambulance: { viewBox: '0 0 200 228', svg: ambulanceFront(true) },
  puddle: { viewBox: '20 0 72 172', svg: suit('wait') },
};
