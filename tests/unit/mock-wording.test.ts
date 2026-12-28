import { expect, test } from 'vitest';
import { mockQuestions } from '../../src/data/mock/questions/index';
import type { MockQuestion } from '../../src/data/mock/topics';
import type { Locale } from '../../src/i18n/types';

/** Common wordings of a statement. None may tell the reader the answer. */
const patterns: Record<Locale, Record<string, RegExp>> = {
  en: {
    'may': /\bmay\b/i,
    'last sentence starts "You may"': /(?:^|[.:] )You may\b[^.]*\.$/,
    'can': /\bcan\b/i,
    'must': /\bmust\b(?! not)/i,
    'last sentence starts "You must"': /(?:^|[.:] )You must\b(?! not)[^.]*\.$/,
    'must not, not allowed or prohibits': /\bmust not\b|\bnot allowed\b|\bprohibit/i,
    'because or so': /\bbecause\b|, so\b/i,
    'even if or even when': /\beven (?:if|when|though|without|in)\b/i,
    'even if': /\beven if\b/i,
    'as long as': /\bas long as\b/i,
    'if or when': /\b(?:if|when)\b/i,
    'without': /\bwithout\b/i,
    'someone else must give way, let, wait or stop': /(?<!\byou )\b(?:must|should|ha(?:s|ve) to) (?:give way|let|wait|stop and (?:let|wait)|slow down to let)\b/i,
    'means, marks or warns': /\b(?:means?|marks|warns)\b/i,
    'all, any, always, every, never or only': /\b(?:all|any|always|every|never|only)\b/i,
  },
  ja: {
    'ends かまいません': /かまいません。$/,
    'ends できます': /できます。$/,
    'ends なければなりません': /なければなりません。$/,
    'ends いけません or なりません (prohibition)': /(?:いけません|てはなりません)。$/,
    'ends ています': /ています。$/,
    'ends です': /です。$/,
    'ので or から (reason)': /ので、|ため、|から、/,
    'ても or でも (even if)': /(?:ても|でも)(?:、|(?!かまいません))/,
    'ても、 (even if)': /ても、/,
    'なくても (even without)': /なくても(?!かまいません)/,
    'someone else gives way or waits': /(?:車|バス|電車|歩行者|自転車|運転者|相手|いる人)(?:のほう)?[がは][^。]*(?:譲ります|譲るべき|(?:譲ら|待た|入れ|発進させ)なければ)/,
    'れば or なら (condition)': /れば、|なら、/,
    'ていれば (condition)': /ていれば/,
    'ときは or 場合は': /ときは|場合は/,
    'すべて, 必ず, 決して, だけ or しか': /すべて|必ず|決して|だけ|しか/,
  },
};

/** The patterns that at least 8 statements share and that go with one answer in more than 75%. */
function telling(qs: MockQuestion[], locale: Locale): string[] {
  return Object.entries(patterns[locale]).flatMap(([name, pattern]) => {
    const found = qs.filter((q) =>
      pattern.test(q.statement[locale].replace(/[\u2060\u200b]/g, '')));
    const yes = found.filter((q) => q.answer).length;
    const no = found.length - yes;
    return found.length >= 8 && Math.max(yes, no) > found.length * 0.75
      ? [`${locale}: ${name}: ${yes} true, ${no} false`] : [];
  });
}

test('no common wording gives the answer away', () => {
  expect([...telling(mockQuestions, 'en'), ...telling(mockQuestions, 'ja')]).toEqual([]);
});

test('names a telling wording and its counts, from 8 questions and above 75%', () => {
  const some = (yes: number, no: number) => Array.from({ length: yes + no }, (_, i) =>
    ({ ...mockQuestions[0]!, answer: i < yes, statement: { en: 'You may turn.', ja: '曲がれます。' } }));
  expect(telling(some(1, 7), 'en')).toContain('en: may: 1 true, 7 false');
  expect(telling(some(2, 6), 'en')).toEqual([]);
  expect(telling(some(0, 7), 'en')).toEqual([]);
});
