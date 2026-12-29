/** Pass rates in percent. `before` is 2024; `after` is Oct-Dec 2025. Rates count attempts, not people. */
export const passRates = {
  written: { before: 92.5, after: 42.8, passed: 11716, attempts: 27354 },
  practical: { before: 30.4, after: 13.1, passed: 3041, attempts: 23245 },
};

/** Jiji Press article reporting the National Police Agency figures above. */
export const sourceUrl: string = 'https://www.jiji.com/jc/article?k=2026030200942&g=soc';

/** Tokyo Metropolitan Police page on converting a foreign licence. */
export const policeUrl: string =
  'https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai05.html';

/** The written test's form until and since 1 October 2025. `pass` is in percent. */
export const writtenTest = {
  before: { questions: 10, pass: 70 },
  after: { questions: 50, pass: 90 },
};

/** The same figures under the names that the page text uses for them. */
export const writtenTestValues = {
  oldQuestions: writtenTest.before.questions,
  oldPass: writtenTest.before.pass,
  questions: writtenTest.after.questions,
  pass: writtenTest.after.pass,
};
