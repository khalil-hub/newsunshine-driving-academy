import type { Question, SceneId } from '../data/questions';
import { restTime, scenes } from '../game/scenes';
import { lastStop, stops } from '../game/stage';
import { createWorld, type Burst } from '../game/world';
import type { Copy } from '../i18n';
import { fill } from '../i18n/fill';
import { drawDrive, joined, keepLog, logged, mastered, otherOf, packDrive, readLog, unpackDrive } from '../lib/drive';
import {
  answer, isLast, missed, next, pack, pickSide, playAgain, retry, score, startGame, unpack, type Game, type Side,
} from '../lib/quiz';
import { dragged, lock, sideAt, swiped, turnedTo } from '../lib/wheel';
import { createLoop } from './loop';
import { partsOf } from './parts';
import { pressGuard } from './press';

/** What Game.astro hands to this script, in the language of the page. */
export type GameContent = {
  /** Two for each scene. A drive asks one of the two in each of five scenes. */
  questions: (Pick<Question, 'id' | 'scene' | 'answer'> & { statement: string; explanation: string; basis: string })[];
  text: Copy['game'] & Copy['answers'];
};

/** Seconds: from question to question, and what is seen of the answer before the sheet covers half of it. */
const driveTime = 2.05;
const revealTime = { right: 1.9, wrong: 1.6 };
/** Pixels between the sign and the sheet. With less, the sign shrinks to the question alone. */
const roomy = 200;
/** A finger that moves less than this many pixels does not take the wheel. */
const slack = 8;
/** What the language links carry after the "#", so that switching does not lose the game. */
const carried = '#drive=';

function setUp(root: HTMLElement) {
  const part = partsOf(root);
  const button = (name: string) => part<HTMLButtonElement>(name);
  const { questions: pool, text }: GameContent = JSON.parse(part('content').textContent ?? '');

  const canvas = part<HTMLCanvasElement>('scene');
  const sign = part('sign');
  const heading = part('heading');
  const wheel = part('wheel');
  const rim = part<SVGGElement>('rim');
  const pads: Record<Side, HTMLButtonElement> = { left: button('pad="true"'), right: button('pad="false"') };
  const feedback = part('feedback');
  const result = part('result');
  const cast = part('cast');
  const sky = button('sky');
  const languages = [...document.querySelectorAll<HTMLAnchorElement>('[data-languages] a:not([aria-current])')];

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reducedMotion.matches;
  const world = createWorld(canvas, still);
  const { camera, scene } = world;

  let log = readLog(pool);
  /** The five questions of this drive, in order, and how far it has come. */
  let questions = drawDrive(pool, log);
  let game = startGame(questions);
  if (location.hash.startsWith(carried)) {
    const [road = '', state = ''] = location.hash.slice(carried.length).split('.');
    const same = unpackDrive(pool, road);
    const come = same && unpack(state, same);
    if (come) [questions, game] = [same, come];
  }
  const total = questions.length;
  const layRoad = () => world.lay(questions.map((q) => q.scene));
  layRoad();
  // It is only for this one arrival: a reload starts afresh.
  if (location.hash.startsWith(carried)) history.replaceState(history.state, '', location.pathname + location.search);

  /** Whether the car is on the move or a reveal is playing, so that no answer is taken. */
  let busy = false;
  /** Whether the car is on its way: until then the scene says where it stands. */
  let driving = false;
  const turn = { angle: 0, goal: 0, held: false };

  const loop = createLoop(root, (seconds) => {
    let moving = loop.advance(seconds);
    if (scene.left > 0 && scene.left < 20) scene.left += seconds;
    if (scene.shock > 0) {
      scene.shock = Math.max(0, scene.shock - seconds * 1.7);
      moving = true;
    }
    if (scene.revealing && scene.shown < restTime && !still()) {
      scene.shown += seconds;
      moving = true;
    }
    if (!driving) {
      const here = sceneAt(scene.stop);
      const moment = world.momentAt(scene.stop);
      camera.z = stops[scene.stop]! + (here?.roll?.(moment) ?? 0);
      camera.x = laneOf(scene.stop) + (here?.veer?.(moment) ?? 0);
    }
    // A look at whoever is there, while the sheet is up.
    const look = feedback.hidden ? 0 : 1;
    if (Math.abs(look - camera.glance) > 0.004 && !still()) {
      camera.glance += (look - camera.glance) * Math.min(1, seconds * 5);
      moving = true;
    } else camera.glance = look;
    for (const edge of ['top', 'bottom', 'middle', 'edge'] as const) {
      const left = camera.goal[edge] - camera[edge];
      if (Math.abs(left) > (edge === 'middle' ? 0.001 : 0.4) && !still()) {
        camera[edge] += left * Math.min(1, seconds * 9);
        moving = true;
      } else camera[edge] = camera.goal[edge];
    }
    if (turn.held) moving = true;
    else if (Math.abs(turn.goal - turn.angle) > 0.3) {
      turn.angle += (turn.goal - turn.angle) * Math.min(1, seconds * 12);
      moving = true;
    } else turn.angle = turn.goal;
    for (const burst of scene.bursts) {
      burst.age += seconds;
      if (burst.age < 2.6 && !still()) moving = true;
    }
    camera.lean = still() ? 0 : -turn.angle / 90;
    rim.setAttribute('transform', `rotate(${turn.angle.toFixed(1)} 100 100)`);
    for (const side of ['left', 'right'] as const)
      pads[side].style.setProperty('--turned', turnedTo(side, turn.angle).toFixed(3));
    world.draw();
    return moving;
  });

  const address = () => `${carried}${packDrive(pool, questions)}.${pack(game, questions)}`;
  const carry = () => {
    for (const link of languages) link.hash = address();
  };
  const say = (words: string) => {
    part('live').textContent = words;
  };
  const buzz = (pattern: number | number[]) => navigator.vibrate?.(pattern);
  const current = () => questions.find((q) => q.id === game.run[game.index])!;
  const isRight = (q: { id: string; answer: boolean }) => game.answers[q.id] === q.answer;
  /** Where the car waits in this state of the game. */
  const stopOf = (g: Game) =>
    g.phase === 'side' ? 0 : g.phase === 'done' ? lastStop : questions.findIndex((q) => q.id === g.run[g.index]) + 1;
  const sceneAt = (stop: number) => {
    const q = questions[stop - 1];
    return q && scenes[q.scene];
  };
  const laneOf = (stop: number) => sceneAt(stop)?.lane ?? 0;
  const truthOf = (q: { answer: boolean }) => fill(text.is, { answer: q.answer ? text.true : text.false });

  // ---- What the panels say ----

  const mark = (el: Element, right: boolean | undefined) => {
    el.classList.toggle('right', right === true);
    el.classList.toggle('wrong', right === false);
  };

  function showDots() {
    root.querySelectorAll('[data-dot]').forEach((dot, i) => {
      const q = questions[i]!;
      const answered = q.id in game.answers;
      mark(dot, answered ? isRight(q) : undefined);
      dot.classList.toggle('now', !answered && q === current());
    });
  }

  function showPanel(panel: HTMLElement | null) {
    feedback.hidden = panel !== feedback;
    result.hidden = cast.hidden = sky.hidden = panel !== result;
    if (panel) root.dataset.panel = panel === feedback ? 'answer' : 'result';
    else delete root.dataset.panel;
  }

  /** Puts the sign and the buttons in the state of the game. The panel below comes later. */
  function showSign() {
    const { phase } = game;
    root.dataset.view = phase;
    heading.classList.toggle('visually-hidden', phase !== 'side');
    part('side').hidden = phase !== 'side';
    part('question').hidden = phase !== 'question' && phase !== 'feedback';
    part('score').hidden = phase !== 'done';
    part('stamp').hidden = true;
    for (const pad of Object.values(pads)) pad.classList.remove('chosen');
    if (phase === 'done') {
      const n = score(game, questions);
      const m = total - n;
      part('score-heading').textContent = fill(text.score, { n, total });
      const { go, first } = game;
      part('remark').textContent =
        first !== null ? fill(go === 2 ? text.secondGo : text.laterGo, { go, first, total }) :
        m === 0 ? text.missedNone : m === 1 ? text.missedOne : n === 0 ? text.missedAll : fill(text.missedSome, { n: m });
    } else if (phase !== 'side') {
      const q = current();
      part('progress').textContent = fill(text.progress, { n: questions.indexOf(q) + 1, total });
      part('statement').textContent = q.statement;
      showDots();
    }
    carry();
  }

  function showFeedback() {
    const q = current();
    const right = isRight(q);
    part('correct').hidden = !right;
    part('incorrect').hidden = right;
    part('truth').textContent = truthOf(q);
    part('found').textContent = text.found[q.scene].line;
    part('explanation').textContent = q.explanation;
    part('basis').textContent = q.basis;
    button('next').textContent = isLast(game) ? text.seeResult : text.next;
    part('stamp').hidden = true;
    showPanel(feedback);
    fit();
  }

  function showResult() {
    const m = total - score(game, questions);
    button('retry').hidden = m === 0;
    button('retry').textContent = m === 1 ? text.retryOne : fill(text.retrySome, { n: m });
    part('share-label').textContent = text.share;
    sayUnshared(null);
    for (const item of cast.children) (item as HTMLElement).hidden = true;
    questions.forEach((q, i) => {
      const member = memberOf(q.scene);
      const item = member.parentElement!;
      const right = isRight(q);
      item.hidden = false;
      item.style.setProperty('--i', String(i));
      cast.append(item);
      mark(item, right);
      member.setAttribute('aria-label', `${text.found[q.scene].name}: ${right ? text.correct : text.incorrect}`);
    });
    showMet();
    showPanel(result);
    fit();
  }

  /** Everyone met so far, on this drive and earlier ones: under the result, and at the start of a new visit. */
  function showMet() {
    const known = mastered(pool, log);
    const total = Object.keys(text.found).length;
    root.querySelectorAll<HTMLElement>('[data-met]').forEach((item) => {
      const id = item.dataset.met!;
      item.classList.toggle('met', log.met.includes(id));
      item.classList.toggle('fresh', known.includes(id) && !item.classList.contains('known'));
      item.classList.toggle('known', known.includes(id));
    });
    const met = fill(text.met, { n: log.met.length, total });
    part('met-count').textContent = log.met.length < total ? met
      : fill(known.length < total ? text.metAll : text.knownAll, { n: known.length, total });
    part('seen').setAttribute('aria-label', met);
  }

  // ---- The camera ----

  /**
   * Frames the road in the gap that the sign and the panel leave, below one and above the other or
   * beside it, and makes room if there is none.
   */
  function fit(atOnce = false) {
    const { clientHeight: height, clientWidth: width } = root;
    const cockpit = part('cockpit');
    const panel = !feedback.hidden ? feedback : !result.hidden ? result : cockpit;
    const signEnd = () => sign.offsetTop + sign.offsetHeight;
    const beside = panel !== cockpit && panel.offsetLeft >= sign.offsetLeft + sign.offsetWidth;
    const under = beside ? 0 : height - panel.offsetTop;
    root.removeAttribute('data-brief');
    if (panel === feedback && height - signEnd() - under < roomy) root.setAttribute('data-brief', '');
    const least = panel === result ? cast.offsetHeight + 40 : 90;
    const needed = Math.max(signEnd() + least + under, beside ? sign.offsetTop + panel.offsetHeight + 12 : 0);
    root.style.setProperty('--needed', `${Math.ceil(needed)}px`);
    // The game may just have grown.
    // The top of the dashboard is round. Without one, the buttons stand on the road.
    const dashboard = cockpit.offsetHeight > 0;
    const bottom = beside ? root.clientHeight : panel.offsetTop + (panel === cockpit && dashboard ? 30 : 0);
    cast.style.bottom = `${root.clientHeight - bottom + 10}px`;
    sky.style.inset = `${signEnd()}px ${beside ? width - panel.offsetLeft : 0}px ${root.clientHeight - bottom}px 0`;
    world.frame({
      top: signEnd() + 6,
      bottom,
      middle: beside ? panel.offsetLeft / 2 / width : 0.5,
      edge: panel === cockpit && !dashboard ? pads.left.offsetLeft + pads.left.offsetWidth : 0,
    }, atOnce);
    loop.wake();
  }

  function resize() {
    world.resize();
    fit(true);
    camera.glance = feedback.hidden ? 0 : 1;
    // At once, because a canvas is blank after a change of size.
    world.draw();
  }

  /** Scrolls up to the game if the visitor has moved past the top of it. */
  function bringIntoView() {
    if (root.getBoundingClientRect().top < -8)
      window.scrollTo({ top: 0, behavior: still() ? 'instant' : 'smooth' });
  }

  /** Scrolls down to the panel if it is below the screen, as when the text is very large. */
  function showBottom() {
    const below = root.getBoundingClientRect().bottom - window.innerHeight;
    if (below > 0 && root.contains(document.activeElement))
      window.scrollBy({ top: below, behavior: still() ? 'instant' : 'smooth' });
  }

  /** Focuses what the visitor should read next, unless they have moved on to another part of the page. */
  function moveFocus(target: HTMLElement) {
    const { activeElement } = document;
    // A press on the wheel or the road can focus what is around the game.
    const here = !activeElement || activeElement.contains(root) || root.contains(activeElement);
    if (!here) return;
    target.focus({ preventScroll: true });
  }

  // ---- What happens ----

  function park(stop: number) {
    Object.assign(scene, { stop, revealing: false, shown: 0, truck: null, left: 0, shock: 0 });
    Object.assign(camera, { z: stops[stop], x: laneOf(stop), time: stop, jolt: 0 });
    driving = false;
  }

  /**
   * Drives on to where the game now is. The old sign goes by overhead, and the next one comes up out of
   * the distance. A stop further off is reached with a cut, from a little way before it.
   */
  async function drive() {
    busy = true;
    bringIntoView();
    showPanel(null);
    fit();
    turn.goal = 0;
    scene.truck = null;
    scene.bursts = [];
    const stop = stopOf(game);
    if (still()) {
      layRoad();
      park(stop);
      showSign();
      fit(true);
    } else {
      const near = stop === scene.stop + 1;
      const leave = (p: number) => {
        sign.style.transform = `translateY(${-p * 156}px) scale(${1 / (1 - p * 0.66)})`;
        sign.style.opacity = String(Math.max(0, 1 - p * 0.8));
      };
      if (near) {
        // Whoever is still on the road gets out of the way first.
        scene.left = 0.001;
        const wait = scene.revealing ? sceneAt(scene.stop)!.wait[scene.right ? 'right' : 'wrong'] : 0;
        void loop.play(0.5, leave);
        if (wait) await loop.play(wait);
        scene.before = scene.right;
      } else {
        canvas.classList.remove('ready');
        await loop.play(0.17);
        park(stop);
        layRoad();
        camera.z -= 34;
        canvas.classList.add('ready');
      }
      driving = true;
      Object.assign(scene, { stop, revealing: false, shown: 0 });
      const [fromZ, fromX, fromTime] = [camera.z, camera.x, camera.time];
      const way = stops[stop]! - fromZ;
      let arrived = false;
      await loop.play(driveTime, (p, past) => {
        const eased = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
        camera.z = fromZ + way * eased;
        camera.x = fromX + (laneOf(stop) - fromX) * Math.min(1, p * 2.4);
        camera.time = fromTime + (stop - fromTime) * eased;
        camera.jolt = Math.sin(past * 15) * 1.5 * Math.sin(p * Math.PI) +
          (p > 0.86 ? Math.sin(((p - 0.86) / 0.14) * Math.PI) * -5 : 0);
        if (p < 0.3) return;
        if (!arrived) {
          arrived = true;
          showSign();
          fit();
        }
        const size = 5 / (5 + way * (1 - eased) * 1.5);
        sign.style.transformOrigin = '50% 120%';
        sign.style.transform = `translateY(${(1 - size) * 46}px) scale(${size})`;
        sign.style.opacity = String(Math.min(1, (p - 0.3) * 6));
      });
      sign.style.cssText = '';
      camera.jolt = 0;
      scene.left = 0;
      driving = false;
    }
    busy = false;
    if (game.phase === 'done') {
      showResult();
      celebrate();
      moveFocus(part('score-heading'));
      say(`${part('score-heading').textContent}. ${part('remark').textContent}`);
    } else {
      fit();
      moveFocus(part('question'));
    }
  }

  /** The warm-up answered with the other side: nothing goes wrong, but something is coming. */
  async function meetTruck() {
    busy = true;
    part('reply').textContent = text.rightNo;
    part('reply').hidden = false;
    heading.classList.add('visually-hidden');
    part('turn-left').hidden = false;
    part('audience').hidden = true;
    say(`${text.rightNo} ${text.turnLeft}`);
    fit();
    if (still()) scene.truck = 0.9;
    else {
      scene.truck = 0;
      await loop.play(0.24);
      turn.goal = 0;
      await loop.play(1.9, (_, past) => {
        scene.truck = past;
        camera.jolt = past < 0.5 ? Math.sin(past * 44) * 5 * (1 - past * 2) : 0;
      });
      scene.truck = null;
    }
    turn.goal = 0;
    pads.right.classList.remove('chosen');
    pads.left.classList.add('glow');
    wheel.classList.add('nudge-left');
    busy = false;
    loop.wake();
  }

  async function pullLeft() {
    busy = true;
    part('reply').textContent = text.leftYes;
    part('reply').hidden = false;
    heading.classList.add('visually-hidden');
    part('turn-left').hidden = true;
    say(text.leftYes);
    fit();
    if (!still()) await loop.play(0.38);
    part('reply').hidden = true;
    await drive();
  }

  /** The answer is in: the stamp, what was there and how it took the answer, and then the sheet. */
  async function reveal() {
    busy = true;
    const right = isRight(current());
    // Another tab may have kept more since this page read it.
    log = logged(joined(log, readLog(pool)), questions, current(), right);
    keepLog(log);
    showDots();
    carry();
    mark(part('stamp'), right);
    part('stamp').hidden = still();
    Object.assign(scene, { revealing: true, right, shown: still() ? restTime : 0, left: 0 });
    loop.wake();
    if (!right) buzz([40, 50, 40]);
    if (!still()) {
      // The brakes: the nose dips, and comes up again when the car stands.
      if (!right)
        void loop.play(0.38).then(() => {
          scene.shock = 1;
          return loop.play(0.6, (p, past) => {
            camera.jolt = p < 1 ? -Math.sin(past * 21) * 17 * (1 - p) ** 1.5 : 0;
          });
        });
      await loop.play(right ? revealTime.right : revealTime.wrong);
    }
    turn.goal = 0;
    busy = false;
    showFeedback();
    moveFocus(button('next'));
    showBottom();
    say([
      right ? text.correct : text.incorrect, part('truth').textContent, part('found').textContent, part('explanation').textContent,
    ].join(' '));
  }

  /** Left or True, right or False: from a button, the wheel, a swipe or an arrow key. */
  function steer(side: Side) {
    if (busy || (game.phase !== 'side' && game.phase !== 'question')) return;
    wheel.classList.remove('nudge', 'nudge-left');
    pads.left.classList.remove('glow');
    part('hint').hidden = true;
    pads[side].classList.add('chosen');
    turn.goal = side === 'left' ? -72 : 72;
    loop.wake();
    buzz(12);
    if (game.phase === 'question') {
      game = answer(game, side === 'left');
      void reveal();
      return;
    }
    game = pickSide(game, side);
    void (side === 'left' ? pullLeft() : meetTruck());
  }

  // ---- The festival ----

  function firework(n: number, age: number, x?: number, y?: number): Burst {
    const top = sign.offsetTop + sign.offsetHeight;
    const gap = camera.goal.bottom - top;
    const [across, down] = ([[0.2, 0.2], [0.78, 0.14], [0.5, 0.3], [0.92, 0.42], [0.08, 0.46]] as const)[n % 5]!;
    return {
      age: still() ? 1.2 : age,
      x: x ?? across,
      y: y ?? top + gap * down * 0.8 + 8,
      radius: Math.min(92, gap * 0.26) * (n % 2 ? 0.8 : 1),
      colour: n,
    };
  }

  /** One firework for each right answer, one after the other. */
  function celebrate() {
    scene.bursts = Array.from({ length: score(game, questions) }, (_, i) => firework(i, -i * 0.42));
    loop.wake();
  }

  let extra = total;
  function oneMore(x?: number, y?: number) {
    scene.bursts = [...scene.bursts.slice(-7), firework(extra++, 0, x, y)];
    loop.wake();
  }

  const card = part<HTMLDialogElement>('card');
  const memberOf = (id: SceneId) => part<HTMLButtonElement>(`member="${id}"`, cast);
  async function openCard(id: SceneId) {
    if (busy || card.open) return;
    const q = questions.find(({ scene: at }) => at === id)!;
    if (!still()) {
      // A jump for joy or a shake of the head, and then the card.
      const jump = isRight(q)
        ? [{}, { transform: 'translateY(-26px) scale(1.12)' }, {}]
        : [{}, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, {}];
      busy = true;
      const { finished } = memberOf(id).querySelector('.figure')!.animate(jump, { duration: 300, easing: 'ease-in-out' });
      // It fails if the browser cancels the jump: then the card comes without it.
      await finished.catch(() => {});
      busy = false;
    }
    part('card-correct').hidden = !isRight(q);
    part('card-incorrect').hidden = isRight(q);
    part('card-truth').textContent = truthOf(q);
    part('card-found').textContent = text.found[id].line;
    part('card-statement').textContent = q.statement;
    part('card-explanation').textContent = q.explanation;
    part('card-basis').textContent = q.basis;
    card.showModal();
  }

  /** Shows the text that could not be copied, in the place of the note about the real test. */
  function sayUnshared(words: string | null) {
    part('share-text').textContent = words;
    part('share-failed').hidden = words === null;
    part('real-test').hidden = words !== null;
  }

  async function share() {
    const { first } = game;
    const n = score(game, questions);
    const words = first === null ? fill(text.shareText, { n, total }) : fill(text.shareAgain, { first, total, n });
    const url = location.origin + location.pathname;
    sayUnshared(null);
    if (navigator.share)
      try {
        await navigator.share({ text: words, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return; // The visitor closed the share sheet.
      }
    try {
      await navigator.clipboard.writeText(`${words} ${url}`);
      part('share-label').textContent = text.copied;
      say(text.copied);
    } catch {
      sayUnshared(`${words} ${url}`);
      say(part('share-failed').textContent!);
    }
  }

  // ---- Controls ----

  const onPress = pressGuard();
  onPress(pads.left, () => steer('left'));
  onPress(pads.right, () => steer('right'));
  const go = (change: () => Game) => () => {
    if (busy) return;
    game = change();
    void drive();
  };
  onPress(button('next'), go(() => next(game)));
  onPress(button('retry'), go(() => {
    const again = retry(game, questions);
    // The same scenes, but each now asks its other question: turning the answer round is not enough.
    const wrong = missed(game, questions);
    questions = questions.map((q) => (wrong.includes(q) ? otherOf(pool, q) : q));
    return { ...again, run: again.run.map((id) => otherOf(pool, pool.find((q) => q.id === id)!).id) };
  }));
  onPress(button('again'), go(() => {
    questions = drawDrive(pool, log);
    return playAgain(questions);
  }));
  onPress(button('share'), () => void share());
  for (const id of Object.keys(text.found) as SceneId[]) onPress(memberOf(id), () => void openCard(id));
  onPress(button('card-close'), () => card.close());
  card.addEventListener('click', (event) => {
    // The box is filled by its content, so this is the shade around it.
    if (event.target === card) card.close();
  });

  const canSteer = () => !busy && (game.phase === 'side' || game.phase === 'question');
  function hold() {
    turn.held = true;
    wheel.classList.remove('nudge', 'nudge-left');
    loop.wake();
  }
  function turnTo(angle: number) {
    if (Math.abs(turn.angle) < lock && Math.abs(angle) >= lock) buzz(8);
    turn.angle = angle;
  }
  /** Lets the wheel go: it answers if it was turned far enough, and else springs back. */
  function release(cancelled: boolean) {
    if (!turn.held) return;
    turn.held = false;
    turn.goal = 0;
    loop.wake();
    const side = sideAt(turn.angle);
    if (side && !cancelled) steer(side);
  }

  /** The direction of a finger or mouse from the hub, in degrees. */
  const directionOf = (event: PointerEvent) => {
    const { left, top, width, height } = wheel.getBoundingClientRect();
    return (Math.atan2(event.clientY - top - height / 2, event.clientX - left - width / 2) * 180) / Math.PI;
  };
  let grip = 0;
  wheel.addEventListener('pointerdown', (event) => {
    if (!canSteer() || !event.isPrimary) return;
    wheel.setPointerCapture(event.pointerId);
    grip = directionOf(event) - turn.angle;
    hold();
  });
  wheel.addEventListener('pointermove', (event) => {
    if (turn.held && event.isPrimary) turnTo(dragged(grip, directionOf(event)));
  });
  wheel.addEventListener('pointerup', () => release(false));
  wheel.addEventListener('pointercancel', () => release(true));

  /** Where a swipe across the scene began. */
  let swipeFrom: number | null = null;
  canvas.addEventListener('pointerdown', (event) => {
    if (canSteer() && event.isPrimary) swipeFrom = event.clientX;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (swipeFrom === null || !event.isPrimary) return;
    const way = event.clientX - swipeFrom;
    if (!turn.held && Math.abs(way) > slack) {
      canvas.setPointerCapture(event.pointerId);
      hold();
    }
    if (turn.held) turnTo(swiped(way));
  });
  const endSwipe = (cancelled: boolean) => () => {
    swipeFrom = null;
    release(cancelled);
  };
  canvas.addEventListener('pointerup', endSwipe(false));
  // The browser took the finger over to scroll the page.
  canvas.addEventListener('pointercancel', endSwipe(true));
  sky.addEventListener('click', (event) => {
    if (busy) return;
    const box = canvas.getBoundingClientRect();
    // A key, or a screen reader, presses no point of it.
    if (event.detail === 0) oneMore();
    else oneMore((event.clientX - box.left) / box.width, event.clientY - box.top);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !canSteer()) return;
    if (event.target instanceof Element && event.target.closest('input, select, textarea')) return;
    // Not from further down the page.
    if (root.getBoundingClientRect().bottom < root.clientHeight * 0.4) return;
    event.preventDefault();
    if (!event.repeat) steer(event.key === 'ArrowLeft' ? 'left' : 'right');
  });

  // ---- Opening the page ----

  for (const pad of Object.values(pads)) pad.hidden = false;
  part('notice').hidden = true;
  wheel.classList.add('ready');
  if (game.phase === 'side') {
    carry();
    part('hint').hidden = false;
    showMet();
    part('seen').hidden = log.met.length === 0;
    wheel.classList.add('nudge');
  } else {
    // Arrived from the other language in the middle of the game.
    park(stopOf(game));
    showSign();
    if (game.phase === 'feedback') {
      Object.assign(scene, { revealing: true, right: isRight(current()), shown: restTime });
      showFeedback();
    } else if (game.phase === 'done') {
      showResult();
      celebrate();
    }
  }
  resize();
  new ResizeObserver(resize).observe(root);
  // The text grows or shrinks when its font arrives.
  const refit = new ResizeObserver(() => {
    if (!busy) fit();
  });
  for (const panel of [sign, feedback, result]) refit.observe(panel);
  // Until the pictures are there, the poster shows in place of an empty road.
  void world.load().then(() => {
    resize();
    canvas.classList.add('ready');
  });
}

document.querySelectorAll<HTMLElement>('[data-game]').forEach(setUp);
