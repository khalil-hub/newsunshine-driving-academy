# Landing Page with Sample Quiz Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bilingual static landing page for Drive Left Japan with a five-question sample quiz and a waitlist form.

**Architecture:** Astro renders one shared page component at `/` (English) and `/ja/` (Japanese) from per-language copy files. Quiz and waitlist logic are pure TypeScript modules with thin DOM scripts on top. Nothing runs on a server.

**Tech Stack:** Astro 7, TypeScript, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-28-landing-page-design.md`

## Global Constraints

- Node >= 22.23.4. Pin `@playwright/test` to exactly `1.63.0` (matches the installed browser); run with `--trace off`.
- Product name in both languages: `Drive Left Japan`.
- Pass rates count attempts: copy says "attempts" / 「延べ人数」 and names the period Oct-Dec 2025.
- No testimonials, user counts, pass guarantees or implied police affiliation. Unbuilt features say "Coming soon" / 「近日公開」.
- All visible text lives in `src/i18n/` or `src/data/`; components contain none.
- Right/wrong is always shown in words, never by colour alone. Everything works by keyboard. Motion respects `prefers-reduced-motion`.
- Quiz answers are never stored or sent. Fonts are self-hosted; no third-party requests on page load.

## Review Focus

1. Double-clicking an answer: counted once, and the next question is not skipped (Task 3).
2. The form service is slow, down or returns an error: the visitor sees a failure message and keeps the typed email (Task 4).
3. Double-submitting the waitlist form: one request only (Task 4).
4. A 320 px phone with long Japanese text: no horizontal scrolling (Task 5).
5. JavaScript off: content is readable, and the quiz area says it needs JavaScript (Task 3).

## Files

| File | Responsibility |
|---|---|
| `src/i18n/types.ts`, `en.ts`, `ja.ts`, `index.ts` | Copy shape, copy, lookup |
| `src/data/questions.ts` | Quiz content in both languages |
| `src/data/facts.ts` | Pass-rate figures and source URL |
| `src/lib/quiz.ts`, `src/lib/waitlist.ts` | Pure logic |
| `src/scripts/quiz-ui.ts`, `src/scripts/waitlist-ui.ts` | DOM wiring |
| `src/components/*.astro` | One per page section, plus `LandingPage.astro` |
| `src/layouts/Base.astro`, `src/styles/global.css` | Head, fonts, design tokens |
| `src/pages/index.astro`, `ja/index.astro`, `privacy.astro`, `ja/privacy.astro` | Routes |
| `tests/unit/`, `tests/e2e/` | Vitest, Playwright |

---

### Task 1: Project setup and content

**Files:** Create `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `vitest.config.ts`, `src/i18n/*`, `src/data/*`; test `tests/unit/content.test.ts`.

**Interfaces — produces:**
- `type Locale = 'en' | 'ja'`; `const locales: Locale[]`; `getCopy(locale: Locale): Copy`; `localePath(locale: Locale, path?: string): string` (`en` -> `/`, `ja` -> `/ja/`)
- `type Question = { id: string; answer: boolean; basis: Record<Locale, string>; statement: Record<Locale, string>; explanation: Record<Locale, string> }`; `const questions: Question[]`
- `const passRates = { written: { before: 92.5, after: 42.8, passed: 11716, attempts: 27354 }, practical: { before: 30.4, after: 13.1, passed: 3041, attempts: 23245 } }`; `const sourceUrl: string`

- [ ] **Step 1:** Add the project files. Scripts: `dev`, `build`, `preview`, `check` (`astro check`), `test` (`vitest run`), `e2e` (`playwright test`). Ignore `node_modules`, `dist`, `.astro`, `test-results`, `playwright-report`.
- [ ] **Step 2: Write the failing test**

```ts
const keys = (o: object, p = ''): string[] => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]);

test('every language has the same keys and no empty text', () => {
  expect(keys(getCopy('ja'))).toEqual(keys(getCopy('en')));
  for (const l of locales) expect(JSON.stringify(getCopy(l))).not.toContain('""');
});
test('five questions with the approved answers', () => {
  expect(questions.map(q => q.answer)).toEqual([false, false, true, false, false]);
  for (const q of questions) for (const l of locales)
    for (const f of [q.statement, q.explanation, q.basis]) expect(f[l]).toBeTruthy();
});
test('percentages match the raw counts', () => {
  for (const r of Object.values(passRates))
    expect(Math.round(r.passed / r.attempts * 1000) / 10).toBe(r.after);
});
```

- [ ] **Step 3:** Run `npm test`. Expected: FAIL, modules missing.
- [ ] **Step 4:** Write copy and data. Question text comes from the spec's table; the Japanese is written naturally, not word for word. `Copy` groups: `meta, nav, hero, problem, quiz, how, practical, about, faq, waitlist, footer, privacy`.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. Commit "Add project setup and bilingual content".

### Task 2: Page and visual design

**Files:** Create `src/layouts/Base.astro`, `src/styles/global.css`, section components, `LandingPage.astro`, four routes, `playwright.config.ts`; test `tests/e2e/page.spec.ts`.

**Interfaces — consumes:** Task 1. **Produces:** `<LandingPage locale={Locale} />`; section ids `quiz`, `waitlist`; mount points `[data-quiz]`, `[data-waitlist]`.

- [ ] **Step 1: Write failing tests** for `/` and `/ja/`: `html[lang]` matches; exactly one `h1`; the page contains `42.8%` and `13.1%`; "Try 5 questions" links to `#quiz`; the language switch goes to the other language; the source link has the spec's Jiji URL; the footer states there is no police affiliation; the privacy link opens a page with an `h1`; `hreflang` links exist for both languages.
- [ ] **Step 2:** Configure Playwright against `npm run build && npm run preview` with a 1280x800 project and a 390x844 project. Run `npm run e2e -- --trace off`. Expected: FAIL.
- [ ] **Step 3:** Load `frontend-design:frontend-design`, then build the page to the spec's visual direction and section order.
- [ ] **Step 4:** Run e2e and `npm run check`. Expected: PASS. Look at screenshots of both languages at both sizes and fix what looks wrong. Commit "Add landing page in English and Japanese".

### Task 3: Sample quiz

**Files:** Create `src/lib/quiz.ts`, `src/scripts/quiz-ui.ts`; modify `src/components/Quiz.astro`; test `tests/unit/quiz.test.ts`, `tests/e2e/quiz.spec.ts`.

**Interfaces — produces:**
- `type QuizState = { index: number; answers: boolean[]; phase: 'question' | 'feedback' | 'done' }`
- `startQuiz(): QuizState`; `answer(s: QuizState, value: boolean): QuizState`; `next(s: QuizState, total: number): QuizState`; `score(s: QuizState, key: boolean[]): number`

- [ ] **Step 1: Write failing unit tests**

```ts
test('a second answer to the same question is ignored', () => {
  const once = answer(startQuiz(), true);
  expect(answer(once, false)).toEqual(once);
});
test('next does nothing before an answer', () => {
  expect(next(startQuiz(), 5)).toEqual(startQuiz());
});
test('runs to done and scores', () => {
  let s = startQuiz();
  for (const v of [false, true, true, false, true]) s = next(answer(s, v), 5);
  expect(s.phase).toBe('done');
  expect(score(s, [false, false, true, false, false])).toBe(3);
});
```

- [ ] **Step 2:** Run `npm test`. Expected: FAIL. Implement the four pure functions. Expected: PASS.
- [ ] **Step 3: Write failing e2e tests:** a wrong answer shows the word "Incorrect", the explanation and the basis; five answers reach a score, the "50 questions, 90%" note and a waitlist link; `dblclick` on True stays on question 1 with feedback; the whole quiz works with Tab and Enter, and focus moves to the feedback and then to the next question; "Try again" restarts at question 1; with JavaScript off the quiz area shows its notice.
- [ ] **Step 4:** Implement the UI. Feedback is in an `aria-live="polite"` region. Run all tests. Expected: PASS. Commit "Add five-question sample quiz".

### Task 4: Waitlist form

**Files:** Create `src/lib/waitlist.ts`, `src/scripts/waitlist-ui.ts`, `.env.example`; modify `src/components/Waitlist.astro`, `playwright.config.ts`; test `tests/unit/waitlist.test.ts`, `tests/e2e/waitlist.spec.ts`.

**Interfaces — produces:**
- `type Stage = '' | 'not-started' | 'failed-written' | 'failed-practical'`
- `isValidEmail(v: string): boolean` (trims first)
- `submitWaitlist(endpoint: string, data: { email: string; stage: Stage; locale: Locale }, fetchFn?: typeof fetch): Promise<'ok' | 'failed'>` — JSON POST with `Accept: application/json`, 10 s timeout, never throws
- Setting: `PUBLIC_WAITLIST_ENDPOINT`

- [ ] **Step 1: Write failing unit tests:** `isValidEmail` accepts `a@b.jp` and `' a@b.jp '`, rejects `''`, `a@b`, `a b@c.jp`; `submitWaitlist` returns `ok` on 200, and `failed` on 500, on a rejected fetch and on timeout (fake timers).
- [ ] **Step 2:** Run, see FAIL, implement, see PASS.
- [ ] **Step 3: Write failing e2e tests.** Unset setting: the button is disabled and the "sign-ups open soon" text shows. With the setting at a second build and port, with the endpoint mocked by `page.route`: success message; invalid email shows an error and sends nothing; a 500 shows the failure message and keeps the email; two quick submits send one request.
- [ ] **Step 4:** Implement. Run all tests. Expected: PASS. Commit "Add waitlist form".

### Task 5: Final checks and README

**Files:** Modify `README.md`; create `public/favicon.svg`; test `tests/e2e/quality.spec.ts`.

- [ ] **Step 1:** Add `@axe-core/playwright`. Write tests for both languages: no serious or critical axe violations; at 320 px wide `document.documentElement.scrollWidth <= 320`; loading the page requests no other origin.
- [ ] **Step 2:** Run, and fix any failure in the page rather than the test.
- [ ] **Step 3:** Write the README: what this is, commands, how to add a language, the waitlist setting, and a "Before launch" list with the spec's two content checks and three owner items.
- [ ] **Step 4:** Run `npm test && npm run check && npm run build && npm run e2e -- --trace off`. Expected: all pass. Commit "Document setup and launch checklist" and push the branch.
