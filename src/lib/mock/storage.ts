import { topics } from '../../data/mock/topics.ts';
import type { Attempt, Result } from './attempt.ts';

export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const attemptKey = 'drive-left-japan.mock.attempt';
const resultsKey = 'drive-left-japan.mock.results';
const probeKey = 'drive-left-japan.mock.probe';
const maxResults = 10;

/** The browser's storage, or null if it will not take a write. */
export function openStore(): Store | null {
  try {
    const store = globalThis.localStorage;
    store.setItem(probeKey, '1');
    store.removeItem(probeKey);
    return store;
  } catch {
    return null;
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

const isCount = (v: unknown, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;

const isList = <T>(v: unknown, length: number, item: (x: unknown) => x is T): v is T[] =>
  Array.isArray(v) && v.length === length && v.every(item);

const isText = (v: unknown): v is string => typeof v === 'string';
const isMark = (v: unknown): v is boolean => typeof v === 'boolean';
const isAnswer = (v: unknown): v is boolean | null => v === null || isMark(v);

/** An attempt from its stored text, checked as in loadAttempt. */
export function parseAttempt(text: string | null, known: Set<string>): Attempt | 'outdated' | null {
  const v = parse(text);
  if (!isRecord(v)) return null;
  const { startedAt, ids, answers, later, index } = v;
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt)) return null;
  if (!Array.isArray(ids) || ids.length === 0 || !ids.every(isText)) return null;
  if (new Set(ids).size !== ids.length) return null;
  if (!isList(answers, ids.length, isAnswer) || !isList(later, ids.length, isMark)) return null;
  if (!isCount(index, ids.length - 1)) return null;
  if (!ids.every((id) => known.has(id))) return 'outdated';
  return { startedAt, ids, answers, later, index };
}

/**
 * The test under way: null if there is none or the stored data is damaged, 'outdated' if it asks a
 * question that is no longer known.
 */
export function loadAttempt(s: Store, known: Set<string>): Attempt | 'outdated' | null {
  return parseAttempt(read(s, attemptKey), known);
}

export function saveAttempt(s: Store, a: Attempt | null): boolean {
  return write(s, attemptKey, a);
}

const topicIds = new Set<string>(topics.map((t) => t.id));

function isResult(v: unknown): v is Result {
  if (!isRecord(v)) return false;
  const { at, score, total, ids, answers, topics: tallies } = v;
  if (typeof at !== 'number' || !Number.isFinite(at)) return false;
  if (!isCount(total, Number.MAX_SAFE_INTEGER) || !isCount(score, total)) return false;
  if (!isList(ids, total, isText) || !isList(answers, total, isAnswer)) return false;
  return (
    isRecord(tallies) &&
    Object.entries(tallies).every(
      ([id, t]) =>
        topicIds.has(id) && isRecord(t) && isCount(t.total, total) && isCount(t.right, t.total),
    )
  );
}

/** Past results, newest first. Damaged entries are left out. */
export function loadResults(s: Store): Result[] {
  const v = parse(read(s, resultsKey));
  return Array.isArray(v) ? v.filter(isResult).slice(0, maxResults) : [];
}

/** Keeps a result. An attempt already stored, say by another tab, is not added again. */
export function addResult(s: Store, r: Result): boolean {
  const stored = loadResults(s);
  if (stored.some((old) => old.at === r.at)) return true;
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
