import { topics } from '../../data/mock/topics.ts';
import { remainingMs, type Attempt, type Page, type Result } from './attempt.ts';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const attemptKey = 'drive-left-japan.mock.attempt';
const resultsKey = 'drive-left-japan.mock.results';
const probeKey = 'drive-left-japan.mock.probe';
const maxResults = 10;

/** The browser's storage, or null if there is none. It may still refuse a write: see canSave. */
export function openStore(): Store | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Whether the browser takes a write. */
export function canSave(s: Store): boolean {
  try {
    s.setItem(probeKey, '1');
    s.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

/** The text's value, or null if it is not JSON. Its shape is not checked. */
function parse(text: string | null): unknown {
  try {
    return JSON.parse(text ?? 'null');
  } catch {
    return null;
  }
}

/** The stored text, or null if there is none or the browser refuses. */
function read(s: Store, key: string): string | null {
  try {
    return s.getItem(key);
  } catch {
    return null;
  }
}

/** Stores the value, or removes the key for null. False if the browser refuses. */
function write(s: Store, key: string, value: unknown): boolean {
  try {
    if (value === null) s.removeItem(key);
    else s.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const isCount = (v: unknown, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;

const isList = <T>(v: unknown, length: number, item: (x: unknown) => x is T): v is T[] =>
  Array.isArray(v) && v.length === length && v.every(item);

const isText = (v: unknown): v is string => typeof v === 'string';
const isMark = (v: unknown): v is boolean => typeof v === 'boolean';
const isAnswer = (v: unknown): v is boolean | null => v === null || isMark(v);

/** An attempt with everything it needs, whatever its questions are now. */
function isAttempt(v: unknown): v is Attempt {
  if (!isRecord(v)) return false;
  const { startedAt, ids, answers, later, index, versions, corrected, builtAt } = v;
  if (!isTime(startedAt) || !isTime(builtAt)) return false;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isText)) return false;
  if (new Set(ids).size !== ids.length) return false;
  if (!isList(answers, ids.length, isAnswer) || !isList(later, ids.length, isMark)) return false;
  if (!isList(versions, ids.length, isText) || !isList(corrected, ids.length, isMark)) return false;
  return isCount(index, ids.length - 1);
}

/** An attempt from its stored text, checked as in loadAttempt. */
export function parseAttempt(text: string | null, page: Page): Attempt | 'newer' | 'older' | null {
  const v = parse(text);
  if (isAttempt(v) && v.ids.every((id, i) => page.versions.get(id) === v.versions[i])) return v;
  // Also one in a shape that this page cannot read.
  if (isRecord(v) && isTime(v.builtAt) && v.builtAt > page.builtAt) return 'newer';
  return isAttempt(v) ? 'older' : null;
}

/**
 * The test under way: null if there is none or the stored data is damaged. If its questions are not
 * those of this page, it is 'newer' when a newer page stored it, so that this page must leave it
 * alone. Otherwise it is 'older', and this page may update or remove it.
 */
export function loadAttempt(s: Store, page: Page): Attempt | 'newer' | 'older' | null {
  return parseAttempt(read(s, attemptKey), page);
}

/** The attempt that loadAttempt calls 'older', as it was stored. */
export function loadOlder(s: Store, page: Page): Attempt | null {
  const text = read(s, attemptKey);
  return parseAttempt(text, page) === 'older' ? (parse(text) as Attempt) : null;
}

/**
 * The number of the question at which a test is under way, or null. For a page that has no questions
 * and so cannot tell whether they have changed: the mock test says so when it opens.
 */
export function questionUnderWay(s: Store, now: number): number | null {
  const v = parse(read(s, attemptKey));
  if (!isAttempt(v) || remainingMs(v, now) === 0) return null;
  return loadResults(s).some((r) => r.at === v.startedAt) ? null : v.index + 1;
}

/** Removes the attempt that began at this time. Any other stays. */
export function endAttempt(s: Store, startedAt: number): void {
  const v = parse(read(s, attemptKey));
  if (isRecord(v) && v.startedAt === startedAt) write(s, attemptKey, null);
}

export function saveAttempt(s: Store, a: Attempt | null): boolean {
  return write(s, attemptKey, a);
}

const topicIds = new Set<string>(topics.map((t) => t.id));

function isResult(v: unknown): v is Result {
  if (!isRecord(v)) return false;
  const { at, score, total, ids, answers, right, versions, corrected, topics: tallies } = v;
  if (!isTime(at)) return false;
  if (!isCount(total, Number.MAX_SAFE_INTEGER) || !isCount(score, total)) return false;
  if (!isList(ids, total, isText) || !isList(answers, total, isAnswer)) return false;
  if (!isList(versions, total, isText) || !isList(corrected, total, isMark)) return false;
  if (!isList(right, total, isMark) || right.filter(Boolean).length !== score) return false;
  return (
    isRecord(tallies) &&
    Object.entries(tallies).every(
      ([id, t]) =>
        topicIds.has(id) && isRecord(t) && isCount(t.total, total) && isCount(t.right, t.total),
    )
  );
}

/** The stored list, each entry unchecked. */
function readResults(s: Store): unknown[] {
  const v = parse(read(s, resultsKey));
  return Array.isArray(v) ? v : [];
}

/** Past results, newest first. Damaged entries are left out. */
export function loadResults(s: Store): Result[] {
  return readResults(s).filter(isResult).slice(0, maxResults);
}

/** Keeps a result. An attempt already stored, say by another tab, is not added again. */
export function addResult(s: Store, r: Result): boolean {
  if (loadResults(s).some((old) => old.at === r.at)) return true;
  // An entry with a time that this page cannot read may be from a newer page, so it stays.
  const stored = readResults(s).filter((v) => isRecord(v) && isTime(v.at));
  return write(s, resultsKey, [r, ...stored].slice(0, maxResults));
}

/** Whether the browser keeps an attempt or results, even damaged ones. */
export function hasSaved(s: Store): boolean {
  return read(s, attemptKey) !== null || read(s, resultsKey) !== null;
}

/** Removes the attempt and the results. False if the browser refuses. */
export function clearSaved(s: Store): boolean {
  return [attemptKey, resultsKey].map((key) => write(s, key, null)).every(Boolean);
}
