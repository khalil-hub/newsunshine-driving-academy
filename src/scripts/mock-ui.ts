import type { TopicId } from '../data/mock/topics';
import { testSkyAt } from '../game/day';
import type { Copy } from '../i18n';
import { fill } from '../i18n/fill';
import {
  goTo, grade, minutes, passMark, remainingMs, setAnswer, startAttempt, studyFirst, toggleLater, updateAttempt,
  type Attempt, type Page, type Result,
} from '../lib/mock/attempt';
import { drawTest } from '../lib/mock/draw';
import {
  answerPractice, isOver, missedIds, nextPractice, startPractice, type Practice,
} from '../lib/mock/practice';
import {
  addResult, canSave, clearSaved, endAttempt, hasSaved, loadAttempt, loadOlder, loadResults, openStore, parseAttempt,
  saveAttempt,
} from '../lib/mock/storage';
import { partsOf } from './parts';
import { pressGuard } from './press';

/** What MockPage.astro hands to this script, in the language of the page. */
export type MockContent = {
  /** See builtAt in site-pool.ts. */
  builtAt: number;
  questions: {
    id: string;
    /** See askedVersion in pool.ts. */
    version: string;
    topic: TopicId;
    answer: boolean;
    statement: string;
    explanation: string;
    basis: { text: string; url: string }[];
  }[];
  topics: { id: TopicId; name: string }[];
  text: { true: string; false: string; is: string } &
    Pick<Copy['mock'], 'start' | 'messages' | 'test' | 'list' | 'confirm' | 'result' | 'practice'>;
};

type Screen = 'start' | 'test' | 'result' | 'practice';
type View = 'question' | 'list' | 'confirm';

const minute = 60_000;
/** A click this near the last one, in pixels, can be the second half of a double-tap. */
const reach = 44;
/** How long after a press nearby an answer is not taken, in milliseconds: nobody has read the question by then. */
const readMs = 1000;
/** How many mistakes show before the visitor asks for all of them. */
const firstMistakes = 3;

function setUp(root: HTMLElement) {
  const part = partsOf(root);
  const button = (name: string) => part<HTMLButtonElement>(name);
  /** A copy of what a template holds. */
  const copyOf = (name: string) =>
    part<HTMLTemplateElement>(name).content.firstElementChild!.cloneNode(true) as HTMLElement;

  const { builtAt, questions, topics, text }: MockContent = JSON.parse(part('content').textContent ?? '');
  const key = new Map(questions.map((q) => [q.id, q]));
  const page: Page = { builtAt, versions: new Map(questions.map((q) => [q.id, q.version])) };
  const items = [...part('items').querySelectorAll('button')];
  const language = document.documentElement.lang === 'ja' ? 'ja-JP' : 'en-GB';
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short' });
  /** The numbers of the questions marked here, as a list to read. */
  const numbers = (marked: boolean[]) =>
    new Intl.ListFormat(language).format(marked.flatMap((is, i) => (is ? [String(i + 1)] : [])));

  const store = openStore();
  /** Whether the attempt is being stored. If not, it lives in this page alone. */
  let saving = store !== null && canSave(store);
  let screen: Screen = 'start';
  let view: View = 'question';
  /** Where to go back to from the confirmation. */
  let cameFrom: View = 'question';
  /** The test under way, or the one whose result is on screen. */
  let attempt: Attempt | null = null;
  let last: Result | null = null;
  /** The result on screen. */
  let shown: Result | null = null;
  /** The recent result on screen, if it was opened again from the start screen. */
  let reopened: Result | null = null;
  /** The missed questions being practised. They touch neither the result nor what is stored. */
  let practice: Practice | null = null;
  let message: keyof Copy['mock']['messages'] | null = null;
  /** Whether the start screen asks before it clears what is stored. */
  let clearing = false;
  let ticking: ReturnType<typeof setTimeout> | undefined;
  let leftBefore = Infinity;

  // ---- What is stored ----

  const hasResult = (startedAt: number) =>
    store !== null && loadResults(store).some((r) => r.at === startedAt);

  /**
   * The stored attempt, unless it has a result already. One whose questions differ from this page's
   * is left alone here: another tab may be in the middle of it. See bringUpToDate.
   */
  function loadUnderWay(): Attempt | 'newer' | 'older' | null {
    if (!store || !saving) return null;
    const stored = loadAttempt(store, page);
    if (stored === null || stored === 'newer' || stored === 'older') return stored;
    if (!hasResult(stored.startedAt)) return stored;
    saveAttempt(store, null);
    return null;
  }

  /**
   * Gives an attempt from an older page the questions of this one, and says what became of it. Only
   * when this page opens or the visitor asks for a test, as it ends the test in an older tab. True if
   * the time was up, so that its result now shows.
   */
  function bringUpToDate(): boolean {
    const older = store && saving ? loadOlder(store, page) : null;
    if (!store || !older) return false;
    if (hasResult(older.startedAt)) {
      saveAttempt(store, null);
      return false;
    }
    const updated = updateAttempt(older, page, Date.now());
    if (!updated) {
      saveAttempt(store, null);
      message = 'outdated';
    } else if (remainingMs(updated, Date.now()) === 0) {
      attempt = updated;
      finish(true);
      return true;
    } else saving = saveAttempt(store, updated);
    return false;
  }

  function change(next: Attempt) {
    attempt = next;
    if (store && saving) saving = saveAttempt(store, next);
  }

  /** Takes over answers from another copy of this attempt, but stays at the question on screen. */
  function follow(other: ReturnType<typeof loadUnderWay>): boolean {
    if (!attempt || !other || other === 'newer' || other === 'older') return false;
    if (other.startedAt !== attempt.startedAt) return false;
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

  /** Scores the test and clears it. Only call it for a test that has just been found to be under way. */
  function finish(timeUp: boolean) {
    if (!attempt) return;
    last = grade(attempt, key);
    if (store) {
      // The result goes first, so that another tab that sees no attempt can find it.
      const kept = addResult(store, last);
      endAttempt(store, attempt.startedAt);
      // Without the attempt there may be room. If not, this page alone holds the result.
      if (!kept && !addResult(store, last)) saving = false;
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
    renderStrip();
    tick();
    settle();
    if (!focus) return;
    focus.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
  }

  /**
   * The strip above every screen: the sky goes from noon to night with the time used, and the car
   * stands at the question on screen, at the end when finishing, or at the score.
   */
  function renderStrip() {
    const strip = part('strip');
    const result = screen === 'result' ? shown : null;
    const inTest = screen === 'test' && attempt !== null;
    const practised = screen === 'practice' ? practice : null;
    const used = result ? 1 : inTest ? 1 - remainingMs(attempt!, Date.now()) / (minutes * minute) : 0;
    const along = result
      ? (result.score / result.total) * 100
      : practised ? Math.min(1, practised.index / Math.max(1, practised.ids.length - 1)) * 100
      : !inTest ? 2 : view === 'confirm' ? 100 : (attempt!.index / (attempt!.ids.length - 1)) * 100;
    for (const [name, value] of Object.entries(testSkyAt(used))) strip.style.setProperty(name, value);
    strip.style.setProperty('--along', String(along));
    strip.classList.toggle('low', screen === 'test' || screen === 'practice');
    part('gate').hidden = !result;
    part('fireworks').toggleAttribute('hidden', !result || result.score < passMark);
  }

  const headingOf = (name: Screen) => part('focus', part(`screen="${name}"`));

  /** When a test began, or nothing: a damaged number can be too large to be a date. */
  const startedText = (at: number) => {
    const started = new Date(at);
    return Number.isNaN(started.getTime()) ? '' : fill(text.start.started, { date: date.format(started) });
  };

  /** The start time of the result in each row of the start screen's list. */
  const rows = new WeakMap<Element, number>();
  /** The button that opens the result of the test that began then. */
  const openerOf = (at: number) =>
    [...part('recent-list').children].find((row) => rows.get(row) === at)?.querySelector('button');

  function renderStart() {
    const stored = loadUnderWay();
    // Starting a test here would replace one that this page does not know.
    const blocked = stored === 'newer';
    attempt = stored === 'newer' || stored === 'older' ? null : stored;
    // The way on from this one is in the fold.
    if (blocked && message !== 'reload') part<HTMLDetailsElement>('saved').open = true;
    if (blocked) message = 'reload';
    else if (attempt?.corrected.includes(true)) message = 'corrected';
    else if (message === 'reload' || message === 'corrected') message = null;
    const saved = store !== null && hasSaved(store);
    if (saved && message === 'cleared') message = null;
    button('start').hidden = blocked || attempt !== null;
    button('resume').hidden = attempt === null;
    button('resume').removeAttribute('aria-label');
    part('message').hidden = message === null;
    part('message').textContent =
      message && fill(text.messages[message], { list: numbers(attempt?.corrected ?? []) });

    const results = store ? loadResults(store) : [];
    // Nothing could be saved, so this page alone knows the last result.
    if (last && !saving && !results.some((r) => r.at === last!.at)) results.unshift(last);
    part('saved').hidden = results.length === 0 && !saved;
    const { some, none } = part('saved-heading').dataset;
    part('saved-heading').textContent = (results.length > 0 ? some : none)!;
    part('saved-only').hidden = results.length > 0 || !store || loadAttempt(store, page) === null;
    const list = part('recent-list');
    const held = [...list.children].find((row) => row.contains(document.activeElement));
    const heldAt = held && rows.get(held);
    part('recent').hidden = results.length === 0;
    list.replaceChildren(...results.map((result) => {
      const { at, score, total } = result;
      const item = copyOf('recent-item');
      const outcome = score >= passMark ? text.start.recentPassed : text.start.recentBelow;
      part('recent-score', item).textContent = fill(outcome, { score, total });
      const time = item.querySelector('time')!;
      time.textContent = startedText(at);
      if (time.textContent) time.dateTime = new Date(at).toISOString();
      const open = part<HTMLButtonElement>('open-result', item);
      const words = item.querySelector('p')!;
      words.id = `mock-result-${at}`;
      open.setAttribute('aria-describedby', words.id);
      onPress(open, () => {
        reopened = result;
        showResult(result, false);
      });
      rows.set(item, at);
      return item;
    }));
    // The rows are new ones: another tab may have changed them.
    if (heldAt !== undefined) (openerOf(heldAt) ?? headingOf('start')).focus({ preventScroll: true });

    clearing &&= saved;
    const focused = document.activeElement;
    const hadFocus = part('saved').contains(focused) && !list.contains(focused);
    button('clear').hidden = !saved || clearing;
    part('clearing').hidden = !clearing;
    part('clear-under-way').hidden = !store || loadAttempt(store, page) === null;
    // Another tab has cleared everything.
    if (hadFocus && !saved && results.length === 0) headingOf('start').focus({ preventScroll: true });
  }

  function askToClear(ask: boolean) {
    clearing = ask;
    if (message === 'notCleared') message = null;
    renderStart();
    const next = ask ? part('clearing') : button('clear');
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  }

  function clear() {
    if (!store) return;
    if (clearSaved(store)) {
      last = null;
      message = 'cleared';
      // There may be room now.
      saving = canSave(store);
    } else message = 'notCleared';
    clearing = false;
    renderStart();
    // Not the heading: this way the message is read out, and once.
    show('start', part('message'));
  }

  function showStart(focus = true) {
    renderStart();
    show('start', focus ? headingOf('start') : null);
  }

  /** Goes back from a result: to the button that opened it, if there is one. */
  function goHome() {
    const from = reopened;
    showStart();
    // Not if a test has ended meanwhile, so that its result shows.
    const opener = from && screen === 'start' ? openerOf(from.at) : null;
    if (opener) part<HTMLDetailsElement>('saved').open = true;
    opener?.focus({ preventScroll: true });
    opener?.scrollIntoView({ block: 'center' });
  }

  /** Opens the test under way, here or in another tab, or else a new one. */
  function openTest() {
    const stored = loadUnderWay();
    if (stored === 'newer' || stored === 'older') {
      // Says what happened first, and lets the visitor go on from there.
      if (!bringUpToDate()) showStart();
      return;
    }
    message = null;
    const newest = [...(last ? [last] : []), ...(store ? loadResults(store) : [])]
      .sort((a, b) => b.at - a.at)[0];
    if (stored) attempt = stored;
    else change(startAttempt(drawTest(questions, newest?.ids ?? []), Date.now(), page));
    leftBefore = Infinity;
    view = 'question';
    if (!underWay()) return;
    renderTest();
    renderNote();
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
    part('answered').textContent = fill(text.test.answered, { n: count, total });

    const { none, one, many } = text.confirm;
    const missing = total - count;
    // Each question still open leads back to it. The names are those of the list.
    for (const [name, open] of [['unanswered', answers.map((a) => a === null)], ['later', later]] as const) {
      const group = part(`open="${name}"`);
      group.hidden = !open.includes(true);
      part('numbers', group).replaceChildren(...open.flatMap((is, i) => {
        if (!is) return [];
        const number = document.createElement('button');
        number.type = 'button';
        number.textContent = String(i + 1);
        number.setAttribute('aria-label', items[i]!.getAttribute('aria-label')!);
        goToQuestion(number, () => i);
        return [number];
      }));
    }
    part('unanswered').textContent =
      fill(missing === 0 ? none : missing === 1 ? one : many, { n: missing, total });

    for (const el of root.querySelectorAll<HTMLElement>('[data-view]')) el.hidden = el.dataset.view !== view;
    part('card').dataset.showing = view;
    renderStrip();
    for (const el of root.querySelectorAll<HTMLElement>('[data-unsaved]')) el.hidden = saving;
  }

  /**
   * Says that the question on screen lost its answer. Not part of renderTest: the note stays until the
   * visitor moves on, so that answering does not shift the buttons.
   */
  function renderNote() {
    const show = attempt?.corrected[attempt.index] === true;
    part('corrected').hidden = !show;
    part('corrected').textContent = show ? text.test.corrected : '';
  }

  /** Shows a part of the test and focuses it. */
  function showView(next: View) {
    view = next;
    renderTest();
    renderNote();
    const focus = part(view === 'question' ? 'question' : `${view}-heading`);
    focus.focus({ preventScroll: true });
    root.scrollIntoView({ block: 'start' });
    settle();
  }

  /** Lets go of the buttons at the bottom where they would hide too much of what is above them. */
  function settle() {
    for (const actions of root.querySelectorAll<HTMLElement>('[data-actions]'))
      actions.classList.toggle('loose', actions.offsetHeight > window.innerHeight * 0.55);
  }

  const nameOf = new Map(topics.map((t) => [t.id, t.name]));
  const word = (value: boolean) => (value ? text.true : text.false);

  /** Links to the official text, in a new tab: leaving this page would close the review. */
  const basisLinks = (question: MockContent['questions'][number]) =>
    question.basis.map((basis) => {
      const link = document.createElement('a');
      link.href = basis.url;
      link.textContent = basis.text;
      link.target = '_blank';
      link.rel = 'noopener';
      const row = document.createElement('li');
      row.append(link);
      return row;
    });

  /** The name of a topic, as a button that shows its mistakes if there are any. */
  function topicLink(id: TopicId, name: string): Node {
    if (!shown?.ids.some((q, i) => !shown!.right[i] && key.get(q)?.topic === id)) return document.createTextNode(name);
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'to-mistakes';
    link.textContent = name;
    onPress(link, () => {
      showMistakes(id);
      const heading = part('review-heading');
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    });
    return link;
  }

  /** Shows the mistakes in one topic, opened, or the first few of all, or all of them. */
  function showMistakes(which: TopicId | 'few' | 'all') {
    const topic = which === 'few' || which === 'all' ? null : which;
    const rows = [...part('review').children] as HTMLElement[];
    rows.forEach((row, i) => {
      row.hidden = topic ? row.dataset.topic !== topic : which === 'few' && i >= firstMistakes;
      const fold = row.querySelector('details');
      if (fold && topic) fold.open = !row.hidden;
    });
    part('review-heading').textContent = topic
      ? fill(text.result.reviewTopic, { topic: nameOf.get(topic)! })
      : text.result.reviewHeading;
    button('show-all').hidden = !rows.some((row) => row.hidden);
    button('show-all').textContent = fill(text.result.showAll, { n: rows.length });
  }

  function showResult(result: Result, timeUp: boolean) {
    shown = result;
    const { at, score, total, ids, answers, right, versions, corrected } = result;
    if (reopened !== result) reopened = null;
    const passed = score >= passMark;

    part('score').textContent = fill(text.result.score, { score, total });
    part('passed').hidden = !passed;
    part('below').hidden = passed;
    const notes = {
      started: reopened ? startedText(at) : '',
      'time-up': timeUp ? text.result.timeUp : '',
      'not-used': corrected.includes(true) ? fill(text.result.corrected, { list: numbers(corrected) }) : '',
    };
    for (const [name, words] of Object.entries(notes)) {
      part(name).hidden = !words;
      part(name).textContent = words;
    }
    part('home-top').hidden = !reopened;
    // Not beside a test under way, which it would open instead of a new one.
    button('again').hidden = reopened !== null && attempt !== null;
    part('topics').replaceChildren(...topics.flatMap(({ id, name }) => {
      const tally = result.topics[id];
      if (!tally) return [];
      const row = copyOf('topic-row');
      row.children[0]!.replaceChildren(topicLink(id, name));
      row.children[1]!.textContent = fill(text.result.tally, tally);
      row.children[2]!.append(...Array.from({ length: tally.total }, (_, i) => {
        const piece = document.createElement('i');
        piece.classList.toggle('right', i < tally.right);
        return piece;
      }));
      return [row];
    }));

    const study = studyFirst(result);
    part('study-plate').hidden = study.length === 0;
    part('study').replaceChildren(...study.map((id) => {
      const item = document.createElement('li');
      item.append(topicLink(id, nameOf.get(id)!));
      return item;
    }));

    const mistakes = ids.flatMap((id, i) => {
      if (right[i]) return [];
      const question = key.get(id);
      const same = question?.version === versions[i];
      const item = copyOf(same ? 'mistake' : 'changed');
      part('number', item).textContent = `${i + 1}.`;
      if (question) item.dataset.topic = question.topic;
      if (!question || !same) return [item];
      const given = answers[i] ?? null;
      part('text', item).textContent = question.statement;
      part('given', item).textContent = given === null ? text.result.notAnswered : word(given);
      part('right', item).textContent = word(question.answer);
      part('why', item).textContent = question.explanation;
      part('basis', item).replaceChildren(...basisLinks(question));
      return [item];
    });
    part('review').replaceChildren(...mistakes);
    showMistakes('few');
    const again = missedIds(result, page.versions).length;
    button('practise').hidden = again === 0;
    button('practise').textContent =
      again === 1 ? text.result.practiseOne : fill(text.result.practiseSome, { n: again });
    part('review-intro').hidden = mistakes.length === 0;
    part('no-mistakes').hidden = mistakes.length > 0;
    show('result', headingOf('result'));
  }

  // ---- Practice ----

  function renderPractice() {
    if (!practice) return;
    const { ids, index, answer } = practice;
    const question = key.get(ids[index]!)!;
    const answered = answer !== null;
    part('practice-progress').textContent = fill(text.practice.progress, { n: index + 1, total: ids.length });
    part('practice-statement').textContent = question.statement;
    for (const value of [true, false]) {
      const choice = part(`practice-answer="${value}"`);
      choice.setAttribute('aria-pressed', String(answer === value));
      choice.toggleAttribute('aria-disabled', false);
      if (answered) choice.setAttribute('aria-disabled', 'true');
    }
    part('practice-correct').hidden = answer !== question.answer;
    part('practice-incorrect').hidden = answer === question.answer;
    part('practice-truth').textContent = fill(text.is, { answer: word(question.answer) });
    part('practice-why').textContent = question.explanation;
    part('practice-basis').replaceChildren(...basisLinks(question));
    part('practice-reply').hidden = !answered;
    const verdict = part(answer === question.answer ? 'practice-correct' : 'practice-incorrect').textContent!.trim();
    part('announce').textContent = !answered ? ''
      : [verdict, part('practice-truth').textContent, question.explanation].join(' ');
    button('practice-next').disabled = !answered;
    renderStrip();
  }

  /** How the practice went, and those still missed once more. */
  function renderPracticeEnd({ ids, missed }: Practice) {
    const more = missed.length;
    part('practice-score').textContent =
      fill(text.practice.score, { n: ids.length - more, total: ids.length });
    button('practice-more').hidden = more === 0;
    button('practice-more').textContent =
      more === 1 ? text.practice.moreOne : fill(text.practice.moreSome, { n: more });
  }

  /** Goes on to a question of the practice or to its end, or back to the result. */
  function practise(next: Practice | null) {
    practice = next;
    if (next) {
      const over = isOver(next);
      part('practice-run').hidden = over;
      part('practice-end').hidden = !over;
      if (over) renderPracticeEnd(next);
      else renderPractice();
      show('practice', part(over ? 'practice-score' : 'practice-question'));
      return;
    }
    show('result', button('practise'));
    button('practise').scrollIntoView({ block: 'center' });
  }

  // ---- The clock ----

  /** Shows the time left, worked out from the start time, and comes back at the next second. */
  function tick() {
    clearTimeout(ticking);
    if (!attempt || screen === 'result' || screen === 'practice') return;
    const left = remainingMs(attempt, Date.now());
    if (left === 0) {
      underWay();
      return;
    }
    const seconds = Math.ceil(left / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    if (screen === 'start') {
      const words = fill(text.start.resume, { n: attempt.index + 1, time });
      button('resume').textContent = words;
      // Its name keeps the time at which the screen was drawn, so that it is not read out each second.
      if (!button('resume').hasAttribute('aria-label')) button('resume').setAttribute('aria-label', words);
    } else {
      renderStrip();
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
    follow(parseAttempt(event.newValue ?? event.oldValue, page));
    // A newer page can have taken the test over.
    if (event.newValue === null || loadAttempt(store, page) === 'newer') underWay();
    else follow(loadAttempt(store, page));
    if (screen === 'test') renderTest();
  });

  // ---- Buttons ----

  const onPress = pressGuard(reach);
  /** For a button in the test: does nothing more if the test has just ended. */
  const onTest = (el: HTMLButtonElement, action: (a: Attempt) => void, wait?: number) =>
    onPress(el, () => {
      if (underWay() && attempt) action(attempt);
    }, wait);
  const goToQuestion = (el: HTMLButtonElement, index: (a: Attempt) => number) =>
    onTest(el, (a) => {
      change(goTo(a, index(a)));
      showView('question');
    });

  onPress(button('start'), openTest);
  onPress(button('resume'), openTest);
  onPress(button('again'), openTest);
  for (const home of root.querySelectorAll<HTMLButtonElement>('[data-home]')) onPress(home, goHome);
  onPress(button('show-all'), () => {
    const next = part('review').querySelector<HTMLElement>(':scope > [hidden]');
    showMistakes('all');
    const focus = next?.querySelector('summary') ?? next;
    if (!focus) return;
    focus.tabIndex = focus.tagName === 'SUMMARY' ? 0 : -1;
    focus.focus();
  });
  onPress(button('practise'), () => {
    if (shown) practise(startPractice(missedIds(shown, page.versions)));
  });
  for (const value of [true, false])
    onPress(button(`practice-answer="${value}"`), () => {
      if (!practice || practice.answer !== null) return;
      practice = answerPractice(practice, value, value === key.get(practice.ids[practice.index]!)!.answer);
      renderPractice();
      // On a small screen the reply can be behind the buttons.
      const reply = part('practice-reply');
      const actions = part('actions', part('screen="practice"')).getBoundingClientRect();
      const under = actions.left <= reply.getBoundingClientRect().left;
      reply.style.scrollMarginBottom = `${under ? window.innerHeight - actions.top + 8 : 8}px`;
      reply.scrollIntoView({ block: 'nearest' });
    }, readMs);
  onPress(button('practice-next'), () => practice && practise(nextPractice(practice)));
  onPress(button('practice-back'), () => practise(null));
  onPress(button('practice-done'), () => practise(null));
  onPress(button('practice-more'), () => practice && practise(startPractice(practice.missed)));
  onPress(button('clear'), () => askToClear(true));
  onPress(button('keep'), () => askToClear(false));
  onPress(button('clear-all'), clear);
  for (const value of [true, false])
    onTest(button(`answer="${value}"`), (a) => {
      change(setAnswer(a, value));
      renderTest();
    }, readMs);
  onTest(button('later'), (a) => {
    change(toggleLater(a));
    renderTest();
  });
  goToQuestion(button('previous'), (a) => a.index - 1);
  goToQuestion(button('next'), (a) => a.index + 1);
  items.forEach((item, i) => goToQuestion(item, () => i));
  onTest(button('all'), () => showView('list'));
  onTest(button('back'), () => showView('question'));
  for (const finishing of root.querySelectorAll<HTMLButtonElement>('[data-finish]'))
    onTest(finishing, () => {
      cameFrom = view;
      showView('confirm');
    });
  onTest(button('cancel'), () => {
    showView(cameFrom);
    part<HTMLButtonElement>('finish', part(`view="${cameFrom}"`)).focus();
  });
  onTest(button('confirm'), () => finish(false));

  window.addEventListener('resize', settle);

  // ---- Opening the page ----

  part('notice').hidden = true;
  // A test whose time has run out goes straight on to its result.
  if (!bringUpToDate()) showStart(false);
}

document.querySelectorAll<HTMLElement>('[data-mock]').forEach(setUp);
