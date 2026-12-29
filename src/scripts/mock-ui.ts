import type { TopicId } from '../data/mock/topics';
import type { Copy } from '../i18n';
import { fill } from '../i18n/fill';
import {
  goTo, grade, passMark, remainingMs, setAnswer, startAttempt, studyFirst, toggleLater,
  type Attempt, type Result,
} from '../lib/mock/attempt';
import { drawTest } from '../lib/mock/draw';
import {
  addResult, clearSaved, hasSaved, loadAttempt, loadResults, openStore, parseAttempt, saveAttempt,
} from '../lib/mock/storage';
import { pressGuard } from './press';

/** What MockPage.astro hands to this script, in the language of the page. */
export type MockContent = {
  questions: {
    id: string;
    topic: TopicId;
    answer: boolean;
    statement: string;
    explanation: string;
    basis: { text: string; url: string }[];
  }[];
  topics: { id: TopicId; name: string }[];
  text: { true: string; false: string } &
    Pick<Copy['mock'], 'start' | 'messages' | 'test' | 'list' | 'confirm' | 'result'>;
};

type Screen = 'start' | 'test' | 'result';
type View = 'question' | 'list' | 'confirm';

const minute = 60_000;
/** A click this near the last one, in pixels, can be the second half of a double-tap. */
const reach = 44;

function setUp(root: HTMLElement) {
  const part = <T extends Element = HTMLElement>(name: string, within: ParentNode = root): T => {
    const el = within.querySelector<T>(`[data-${name}]`);
    if (!el) throw new Error(`The mock test has no [data-${name}]`);
    return el;
  };
  const button = (name: string) => part<HTMLButtonElement>(name);
  /** A copy of what a template holds. */
  const copyOf = (name: string) =>
    part<HTMLTemplateElement>(name).content.firstElementChild!.cloneNode(true) as HTMLElement;

  const { questions, topics, text }: MockContent = JSON.parse(part('content').textContent ?? '');
  const key = new Map(questions.map((q) => [q.id, q]));
  const known = new Set(key.keys());
  const items = [...part('items').querySelectorAll('button')];
  const marks = [...part('marks').querySelectorAll('rect')];
  const date = new Intl.DateTimeFormat(document.documentElement.lang === 'ja' ? 'ja-JP' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const store = openStore();
  /** Whether the attempt is being stored. If not, it lives in this page alone. */
  let saving = store !== null;
  let screen: Screen = 'start';
  let view: View = 'question';
  /** Where to go back to from the confirmation. */
  let cameFrom: View = 'question';
  /** The test under way, or the one whose result is on screen. */
  let attempt: Attempt | null = null;
  let last: Result | null = null;
  let message: keyof Copy['mock']['messages'] | null = null;
  /** Whether the start screen asks before it clears what is stored. */
  let clearing = false;
  let ticking: ReturnType<typeof setTimeout> | undefined;
  let leftBefore = Infinity;

  // ---- What is stored ----

  /**
   * The stored attempt, unless it has a result already. An outdated one is left alone: it may be this
   * page that is out of date, with a newer one open in another tab.
   */
  function loadUnderWay(): Attempt | 'outdated' | null {
    if (!store || !saving) return null;
    const stored = loadAttempt(store, known);
    if (stored === null || stored === 'outdated') return stored;
    if (!loadResults(store).some((r) => r.at === stored.startedAt)) return stored;
    saveAttempt(store, null);
    return null;
  }

  function change(next: Attempt) {
    attempt = next;
    if (store && saving) saving = saveAttempt(store, next);
  }

  /** Takes over answers from another copy of this attempt, but stays at the question on screen. */
  function follow(other: Attempt | 'outdated' | null): boolean {
    if (!attempt || !other || other === 'outdated' || other.startedAt !== attempt.startedAt) return false;
    attempt = { ...other, index: attempt.index };
    return true;
  }

  /**
   * Whether the test is still under way, after catching up with other tabs and the clock. If it is
   * not, the screen has changed. Everything the visitor does in a test asks this first.
   */
  function underWay(): boolean {
    if (!attempt) return false;
    if (saving && !follow(loadUnderWay())) {
      endedElsewhere(attempt);
      return false;
    }
    if (remainingMs(attempt, Date.now()) > 0) return true;
    finish(true);
    return false;
  }

  /** Scores the test and clears it. Only call it for a test that underWay has just confirmed. */
  function finish(timeUp: boolean) {
    if (!attempt) return;
    last = grade(attempt, key);
    if (store) {
      // The result goes first, so that another tab that sees no attempt can find it.
      const kept = addResult(store, last);
      const stored = loadAttempt(store, known);
      if (stored && stored !== 'outdated' && stored.startedAt === attempt.startedAt)
        saveAttempt(store, null);
      // Without the attempt there may be room.
      if (!kept) addResult(store, last);
    }
    showResult(last, timeUp);
  }

  /** Another tab finished this test, or its data was cleared. */
  function endedElsewhere(mine: Attempt) {
    const result = store && loadResults(store).find((r) => r.at === mine.startedAt);
    if (screen === 'test' && result) {
      last = result;
      // How it ended is not known here.
      showResult(result, false);
      return;
    }
    if (screen === 'test') message = 'gone';
    showStart();
  }

  // ---- Screens ----

  function show(next: Screen, focus: HTMLElement | null) {
    screen = next;
    for (const el of root.querySelectorAll<HTMLElement>('[data-screen]'))
      el.hidden = el.dataset.screen !== next;
    for (const el of root.querySelectorAll<HTMLElement>('[data-unsaved]')) el.hidden = saving;
    if (next !== 'start') clearing = false;
    if (next !== 'test') part('announce').textContent = '';
    tick();
    if (!focus) return;
    focus.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  }

  const headingOf = (name: Screen) => part('focus', part(`screen="${name}"`));

  function renderStart() {
    const stored = loadUnderWay();
    // Starting a test here would replace one that this page does not know.
    const blocked = stored === 'outdated';
    if (blocked) message = 'reload';
    else if (message === 'reload') message = null;
    const saved = store !== null && hasSaved(store);
    if (saved && message === 'cleared') message = null;
    attempt = blocked ? null : stored;
    button('start').hidden = blocked || attempt !== null;
    button('resume').hidden = attempt === null;
    part('under-way').hidden = attempt === null;
    part('message').hidden = message === null;
    part('message').textContent = message && text.messages[message];

    const results = store ? loadResults(store) : [];
    part('recent').hidden = results.length === 0;
    part('recent-list').replaceChildren(...results.map(({ at, score, total }) => {
      const item = copyOf('recent-item');
      const words = score >= passMark ? text.start.recentPassed : text.start.recentBelow;
      part('recent-score', item).textContent = fill(words, { score, total });
      const time = item.querySelector('time')!;
      const started = new Date(at);
      // A damaged number can be too large to be a date.
      if (!Number.isNaN(started.getTime())) {
        time.dateTime = started.toISOString();
        time.textContent = fill(text.start.started, { date: date.format(started) });
      }
      return item;
    }));

    clearing &&= saved;
    const focused = document.activeElement;
    const hadFocus = focused === button('clear') || part('clearing').contains(focused);
    button('clear').hidden = !saved || clearing;
    part('clearing').hidden = !clearing;
    part('clear-under-way').hidden = !store || loadAttempt(store, known) === null;
    // Another tab has cleared everything.
    if (hadFocus && !saved) headingOf('start').focus({ preventScroll: true });
  }

  function askToClear(ask: boolean) {
    clearing = ask;
    renderStart();
    const next = ask ? part('clearing') : button('clear');
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  }

  function clear() {
    // If the browser refuses, the question stays.
    if (!store || !clearSaved(store)) return;
    last = null;
    message = 'cleared';
    showStart();
    // Not the heading: this way the message is read out, and once.
    part('message').focus({ preventScroll: true });
  }

  function showStart(focus = true) {
    renderStart();
    show('start', focus ? headingOf('start') : null);
  }

  /** Opens the test under way, here or in another tab, or else a new one. */
  function openTest() {
    const stored = loadUnderWay();
    if (stored === 'outdated') {
      showStart();
      return;
    }
    message = null;
    const newest = [...(last ? [last] : []), ...(store ? loadResults(store) : [])]
      .sort((a, b) => b.at - a.at)[0];
    if (stored) attempt = stored;
    else change(startAttempt(drawTest(questions, newest?.ids ?? []), Date.now()));
    leftBefore = Infinity;
    view = 'question';
    if (!underWay()) return;
    renderTest();
    show('test', part('question'));
  }

  function renderTest() {
    if (!attempt) return;
    const { ids, index, answers, later } = attempt;
    const total = ids.length;
    const count = answers.filter((a) => a !== null).length;

    part('progress').textContent = fill(text.test.progress, { n: index + 1, total });
    part('statement').textContent = key.get(ids[index]!)!.statement;
    for (const value of [true, false])
      part(`answer="${value}"`).setAttribute('aria-pressed', String(answers[index] === value));
    part('later').setAttribute('aria-checked', String(later[index]));
    button('previous').disabled = index === 0;
    button('next').disabled = index === total - 1;

    items.forEach((item, i) => {
      const n = i + 1;
      const answered = answers[i] !== null;
      const name = fill(answered ? text.list.answeredItem : text.list.unansweredItem, { n });
      item.setAttribute('aria-label', later[i] ? fill(text.list.laterItem, { item: name }) : name);
      item.classList.toggle('answered', answered);
      item.classList.toggle('marked', later[i]);
      if (i === index) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    marks.forEach((mark, i) => mark.classList.toggle('here', answers[i] !== null));
    for (const el of root.querySelectorAll('[data-answered]'))
      el.textContent = fill(text.test.answered, { n: count, total });

    const { none, one, many } = text.confirm;
    const missing = total - count;
    part('unanswered').textContent =
      fill(missing === 0 ? none : missing === 1 ? one : many, { n: missing, total });

    for (const el of root.querySelectorAll<HTMLElement>('[data-view]')) el.hidden = el.dataset.view !== view;
    part('foot').hidden = view === 'confirm';
    button('all').hidden = view === 'list';
    button('back').hidden = view !== 'list';
    for (const el of root.querySelectorAll<HTMLElement>('[data-unsaved]')) el.hidden = saving;
  }

  /** Shows a part of the test and focuses it. From question to question the page moves only if it must. */
  function showView(next: View) {
    view = next;
    renderTest();
    const focus = part(view === 'question' ? 'question' : `${view}-heading`);
    focus.focus({ preventScroll: true });
    if (view === 'question') focus.scrollIntoView({ block: 'nearest' });
    else root.scrollIntoView({ block: 'start' });
  }

  function showResult(result: Result, timeUp: boolean) {
    const { score, total, ids, answers } = result;
    const nameOf = new Map(topics.map((t) => [t.id, t.name]));
    const passed = score >= passMark;

    part('score').textContent = fill(text.result.score, { score, total });
    part('passed').hidden = !passed;
    part('below').hidden = passed;
    part('time-up').hidden = !timeUp;
    part('topics').replaceChildren(...topics.flatMap(({ id, name }) => {
      const tally = result.topics[id];
      if (!tally) return [];
      const row = copyOf('topic-row');
      row.children[0]!.textContent = name;
      row.children[1]!.textContent = fill(text.result.tally, tally);
      return [row];
    }));

    const study = studyFirst(result);
    part('study-plate').hidden = study.length === 0;
    part('study').replaceChildren(...study.map((id) => {
      const item = document.createElement('li');
      item.textContent = nameOf.get(id)!;
      return item;
    }));

    const word = (value: boolean) => (value ? text.true : text.false);
    const mistakes = ids.flatMap((id, i) => {
      const question = key.get(id)!;
      const given = answers[i] ?? null;
      if (given === question.answer) return [];
      const item = copyOf('mistake');
      part('number', item).textContent = fill(text.test.progress, { n: i + 1, total });
      part('text', item).textContent = question.statement;
      part('given', item).textContent = given === null ? text.result.notAnswered : word(given);
      part('right', item).textContent = word(question.answer);
      part('why', item).textContent = question.explanation;
      part('basis', item).replaceChildren(...question.basis.map((basis) => {
        const link = document.createElement('a');
        link.href = basis.url;
        link.textContent = basis.text;
        // In a new tab, because leaving this page would lose the review.
        link.target = '_blank';
        link.rel = 'noopener';
        const row = document.createElement('li');
        row.append(link);
        return row;
      }));
      return [item];
    });
    part('review').replaceChildren(...mistakes);
    part('review-intro').hidden = mistakes.length === 0;
    part('no-mistakes').hidden = mistakes.length > 0;
    show('result', headingOf('result'));
  }

  // ---- The clock ----

  /** Shows the time left, worked out from the start time, and comes back at the next second. */
  function tick() {
    clearTimeout(ticking);
    if (!attempt || screen === 'result') return;
    const left = remainingMs(attempt, Date.now());
    if (left === 0) {
      underWay();
      return;
    }
    const seconds = Math.ceil(left / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    if (screen === 'start') {
      const values = { n: attempt.index + 1, total: attempt.ids.length, time };
      part('under-way').textContent = fill(text.start.underWay, values);
    } else {
      part('clock').textContent = fill(text.test.timeLeft, { time });
      part('clock').classList.toggle('ending', left <= 5 * minute);
      const passes = (n: number) => leftBefore > n * minute && left <= n * minute;
      // Not when a test is opened late: only when the time goes past.
      if (leftBefore !== Infinity) {
        if (passes(1)) part('announce').textContent = text.test.minuteLeft;
        else if (passes(5)) part('announce').textContent = fill(text.test.minutesLeft, { n: 5 });
      }
      leftBefore = left;
    }
    ticking = setTimeout(tick, left % 1000 || 1000);
  }

  /** Catches up after the page was hidden or asleep. */
  function catchUp() {
    if (screen === 'start') showStart(false);
    else if (screen === 'test' && underWay()) {
      renderTest();
      tick();
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) catchUp();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) catchUp();
  });
  window.addEventListener('storage', (event) => {
    if (event.storageArea !== store) return;
    if (screen === 'start') showStart(false);
    if (screen !== 'test' || !saving || !store) return;
    // When the attempt is removed, the event still holds its last answers.
    follow(parseAttempt(event.newValue ?? event.oldValue, known));
    if (event.newValue === null) underWay();
    else follow(loadAttempt(store, known));
    if (screen === 'test') renderTest();
  });

  // ---- Buttons ----

  const onPress = pressGuard(reach);
  /** For a button in the test: does nothing more if the test has just ended. */
  const onTest = (el: HTMLButtonElement, action: (a: Attempt) => void) =>
    onPress(el, () => {
      if (underWay() && attempt) action(attempt);
    });
  const goToQuestion = (el: HTMLButtonElement, index: (a: Attempt) => number) =>
    onTest(el, (a) => {
      change(goTo(a, index(a)));
      showView('question');
    });

  onPress(button('start'), openTest);
  onPress(button('resume'), openTest);
  onPress(button('again'), openTest);
  onPress(button('clear'), () => askToClear(true));
  onPress(button('keep'), () => askToClear(false));
  onPress(button('clear-all'), clear);
  for (const value of [true, false])
    onTest(button(`answer="${value}"`), (a) => {
      change(setAnswer(a, value));
      renderTest();
    });
  onTest(button('later'), (a) => {
    change(toggleLater(a));
    renderTest();
  });
  goToQuestion(button('previous'), (a) => a.index - 1);
  goToQuestion(button('next'), (a) => a.index + 1);
  items.forEach((item, i) => goToQuestion(item, () => i));
  onTest(button('all'), () => showView('list'));
  onTest(button('back'), () => showView('question'));
  onTest(button('finish'), () => {
    cameFrom = view;
    showView('confirm');
  });
  onTest(button('cancel'), () => {
    showView(cameFrom);
    button('finish').focus();
  });
  onTest(button('confirm'), () => finish(false));

  // ---- Opening the page ----

  part('notice').hidden = true;
  // Only here, on a page just loaded, is it the stored attempt that is out of date.
  if (store && loadAttempt(store, known) === 'outdated') {
    saveAttempt(store, null);
    message = 'outdated';
  }
  // A test whose time has run out goes straight on to its result.
  showStart(false);
}

document.querySelectorAll<HTMLElement>('[data-mock]').forEach(setUp);
