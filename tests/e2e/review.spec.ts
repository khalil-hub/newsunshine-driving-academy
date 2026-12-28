import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { exportReview, reviewQuestions } from '../../scripts/export-review.ts';

const { topics, questions } = reviewQuestions();
const mock = questions.filter((q) => q.topic !== 'landing');
const [first, second] = questions;
const secondTopic = topics[1]!;

const folder = mkdtempSync(join(tmpdir(), 'review-'));
test.beforeAll(() => exportReview(folder));
test.afterAll(() => rmSync(folder, { recursive: true, force: true }));

type Stored = Record<string, unknown>;
type StandIn = {
  docs: Record<string, Stored>;
  /** What the page asked for, in order. */
  writes: [string, string, Stored?][];
  /** Makes the next writes fail with this code, or wait until release() is called. */
  fail: string;
  hold: boolean;
  release: () => void;
  /** Sends the saved documents to the page, as when the other founder saves. */
  emit: (options?: { fromCache?: boolean }) => void;
  /** Ends the subscription, as when access is lost. */
  end: () => void;
  subscriptions: number;
};
declare global {
  interface Window { standIn: StandIn }
}

type Options = {
  docs?: Record<string, Stored>;
  /** 'none': no database in this view. 'waiting': it has not answered. 'cached': only an old copy has. */
  db?: 'ready' | 'none' | 'waiting' | 'cached';
  editor?: boolean;
};

/** Opens the exported page on its own made-up site, with a stand-in for what Claude provides. */
async function open(page: Page, { docs = {}, db = 'ready', editor = true }: Options = {}) {
  await page.route('https://review.test/**', (route) => {
    const { pathname } = new URL(route.request().url());
    const file = { '/': 'index.html', '/questions.json': 'questions.json' }[pathname];
    return file
      ? route.fulfill({
          contentType: file.endsWith('html') ? 'text/html; charset=utf-8' : 'application/json',
          body: readFileSync(join(folder, file)),
        })
      : route.fulfill({ status: 404 });
  });
  await page.addInitScript(({ docs, db, editor }) => {
    let listener: ((snap: unknown) => void) | undefined;
    let onError: ((e: unknown) => void) | undefined;
    const s: StandIn = window.standIn = {
      docs, writes: [], fail: '', hold: false, release: () => {}, subscriptions: 0,
      emit: ({ fromCache = false } = {}) => {
        const metadata = { fromCache, hasPendingWrites: false };
        listener?.({
          metadata,
          docs: Object.entries(s.docs).map(([id, data]) =>
            ({ id, exists: true, metadata, data: () => Object.freeze(structuredClone(data)) })),
        });
      },
      end: () => onError?.({ code: 'revoked', message: 'x' }),
    };
    const write = async (kind: string, id: string, data?: Stored) => {
      s.writes.push([kind, id, data]);
      if (s.hold) await new Promise<void>((done) => { s.release = done; });
      if (s.fail) throw { code: s.fail, message: 'x' };
      if (data) s.docs[id] = data;
      else delete s.docs[id];
      s.emit();
    };
    const doc = (path: string) => ({
      set: (data: Stored) => write('set', path.replace('decisions/', ''), structuredClone(data)),
      delete: () => write('delete', path.replace('decisions/', '')),
    });
    const database = {
      doc,
      collection: () => ({
        onSnapshot: (next: typeof listener, error: typeof onError) => {
          s.subscriptions++;
          listener = next;
          onError = error;
          setTimeout(() => s.emit({ fromCache: db === 'cached' }), 0);
          return () => {};
        },
      }),
    };
    const names: Record<string, string> = { u_me: 'Khalil', u_other: 'Aya <b>T</b>' };
    const user = {
      id: async () => 'u_me',
      canEdit: async () => editor,
      profiles: async (ids: string[]) =>
        Object.fromEntries(ids.map((id) => [id, { id, name: names[id] ?? '', isMe: id === 'u_me' }])),
    };
    Object.assign(window, {
      claude: {
        use: async (name: string) => {
          if (name === 'user') return user;
          if (db === 'waiting') return new Promise(() => {});
          return db === 'none' ? null : database;
        },
      },
    });
  }, { docs, db, editor });
  await page.goto('https://review.test/');
  await expect(card(page, first!.id)).toBeVisible();
}

const card = (page: Page, id: string) => page.locator(`#q-${id}`);
const button = (page: Page, id: string, name: string) =>
  card(page, id).getByRole('button', { name, exact: true });
/** The saved decision a card shows, as opposed to the button with the same words. */
const decision = (page: Page, id: string, name: string) =>
  card(page, id).getByRole('strong').filter({ hasText: name });
const saved = (id: string, change: Stored = {}): Record<string, Stored> => ({
  [id]: {
    fingerprint: questions.find((q) => q.id === id)!.fingerprint,
    decision: 'approve', note: '', by: 'u_other', at: '2026-12-27T03:04:05.000Z', ...change,
  },
});
const writes = (page: Page) => page.evaluate(() => window.standIn.writes);
const chooseTopic = async (page: Page, name: string) => {
  const menu = page.locator('#topics summary');
  if (await menu.isVisible()) await menu.click();
  await page.locator('#topics').getByRole('button', { name }).click();
};

test('shows a question in both languages, with its answer, explanation and official text', async ({ page }) => {
  await open(page);
  const shown = card(page, first!.id);
  for (const text of [first!.statement, first!.explanation]) {
    await expect(shown.getByText(text.en, { exact: true })).toHaveAttribute('lang', 'en');
    await expect(shown.locator('[lang=ja]').filter({ hasText: text.ja })).toBeVisible();
  }
  await expect(shown.getByText(`Answer: ${first!.answer ? 'True' : 'False'}`)).toBeVisible();
  for (const b of first!.basis) {
    const link = shown.getByRole('link').filter({ hasText: b.en }).first();
    await expect(link).toHaveAttribute('href', b.url);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toContainText(b.ja);
  }
});

test('approving saves the right document and says who decided', async ({ page }) => {
  await open(page);
  await button(page, first!.id, 'Approve').click();
  await expect(decision(page, first!.id, 'Approved')).toBeVisible();
  await expect(card(page, first!.id)).toContainText('You, ');
  await expect(button(page, first!.id, 'Approve')).toBeHidden();
  await expect(button(page, first!.id, 'Change')).toBeFocused();
  const [[kind, id, data]] = await writes(page) as [[string, string, Stored]];
  expect([kind, id]).toEqual(['set', first!.id]);
  expect(data).toEqual({
    fingerprint: first!.fingerprint, decision: 'approve', note: '', by: 'u_me', at: expect.any(String),
  });
  expect(Math.abs(Date.parse(data.at as string) - Date.now())).toBeLessThan(60_000);
});

test('"Needs a fix" requires a note', async ({ page }) => {
  await open(page);
  await button(page, first!.id, 'Needs a fix').click();
  const note = card(page, first!.id).getByLabel('What needs fixing?');
  await expect(note).toBeFocused();
  await note.fill('   ');
  await button(page, first!.id, 'Save').click();
  await expect(card(page, first!.id).getByText('Write what needs fixing first.')).toBeVisible();
  await expect(note).toBeFocused();
  expect(await writes(page)).toEqual([]);
  await note.fill(' The sign is <b>blue</b> ');
  await button(page, first!.id, 'Save').click();
  await expect(decision(page, first!.id, 'Needs a fix')).toBeVisible();
  await expect(card(page, first!.id).getByText('The sign is <b>blue</b>')).toBeVisible();
  expect(await writes(page)).toMatchObject([['set', first!.id, { decision: 'fix', note: 'The sign is <b>blue</b>' }]]);
});

test('rejecting takes a second step, and the reason is optional', async ({ page }) => {
  await open(page);
  await button(page, first!.id, 'Reject').click();
  await expect(card(page, first!.id).getByLabel('Why? (optional)')).toBeFocused();
  expect(await writes(page)).toEqual([]);
  await button(page, first!.id, 'Reject question').click();
  await expect(decision(page, first!.id, 'Rejected')).toBeVisible();
  expect(await writes(page)).toMatchObject([['set', first!.id, { decision: 'reject', note: '' }]]);
});

test('a decision can be changed and undone', async ({ page }) => {
  await open(page, { docs: saved(first!.id, { decision: 'fix', note: 'Old note' }) });
  await button(page, first!.id, 'Change').click();
  await button(page, first!.id, 'Needs a fix').click();
  await expect(card(page, first!.id).getByLabel('What needs fixing?')).toHaveValue('Old note');
  await button(page, first!.id, 'Cancel').click();
  expect(await writes(page)).toEqual([]);
  await button(page, first!.id, 'Change').click();
  await button(page, first!.id, 'Approve').click();
  await expect(decision(page, first!.id, 'Approved')).toBeVisible();
  await button(page, first!.id, 'Change').click();
  await button(page, first!.id, 'Remove decision').click();
  await expect(button(page, first!.id, 'Approve')).toBeFocused();
  await expect(decision(page, first!.id, 'Approved')).toBeHidden();
  expect((await writes(page)).map(([kind]) => kind)).toEqual(['set', 'delete']);
});

test('a decision on older text shows that the question changed, and counts as unchecked', async ({ page }) => {
  await open(page, { docs: saved(first!.id, { fingerprint: 'old', decision: 'fix', note: 'Wrong colour' }) });
  await expect(card(page, first!.id).getByText('Changed since you checked it')).toBeVisible();
  await expect(card(page, first!.id).getByText('Wrong colour')).toBeVisible();
  await expect(button(page, first!.id, 'Approve')).toBeEnabled();
  await expect(page.getByText(`0 of ${mock.length} checked`)).toBeVisible();
});

test('a failed save says so and keeps the note', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { window.standIn.fail = 'unavailable'; });
  await button(page, first!.id, 'Needs a fix').click();
  const note = card(page, first!.id).getByLabel('What needs fixing?');
  await note.fill('The sign is blue');
  await button(page, first!.id, 'Save').click();
  await expect(card(page, first!.id).getByText('Not saved.')).toContainText('Your note is still here');
  await expect(note).toHaveValue('The sign is blue');
  await page.evaluate(() => { window.standIn.fail = ''; });
  await button(page, first!.id, 'Save').click();
  await expect(decision(page, first!.id, 'Needs a fix')).toBeVisible();
  await expect(card(page, first!.id).getByText('Not saved.')).toBeHidden();
});

test('a failed change keeps the decision that is saved', async ({ page }) => {
  await open(page, { docs: saved(first!.id) });
  await page.evaluate(() => { window.standIn.fail = 'unavailable'; });
  await button(page, first!.id, 'Change').click();
  await button(page, first!.id, 'Remove decision').click();
  await expect(card(page, first!.id).getByText('Not saved.')).toBeVisible();
  await expect(decision(page, first!.id, 'Approved')).toBeVisible();
});

test('writes once at a time for a question, and says it is saving', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { window.standIn.hold = true; });
  await button(page, first!.id, 'Approve').click();
  await expect(card(page, first!.id).getByText('Saving…')).toBeVisible();
  await button(page, first!.id, 'Approve').click({ force: true });
  await button(page, first!.id, 'Reject').click({ force: true });
  await expect(card(page, first!.id).getByRole('textbox')).toBeHidden();
  await page.evaluate(() => window.standIn.release());
  await expect(decision(page, first!.id, 'Approved')).toBeVisible();
  expect(await writes(page)).toHaveLength(1);
});

test('without a database the questions show and the page says decisions cannot be saved', async ({ page }) => {
  await open(page, { db: 'none' });
  await expect(page.getByText('Decisions cannot be saved here.')).toBeVisible();
  await expect(button(page, first!.id, 'Approve')).toBeDisabled();
});

for (const db of ['waiting', 'cached'] as const)
  test(`saving stays off until the database answers (${db})`, async ({ page }) => {
    await page.clock.install();
    await open(page, { db, docs: saved(first!.id) });
    await expect(page.getByText('Connecting to the saved decisions.')).toBeVisible();
    await expect(button(page, second!.id, 'Approve')).toBeDisabled();
    await page.clock.runFor(11_000);
    await expect(page.getByText('Still connecting.')).toBeVisible();
    if (db === 'waiting') return;
    await page.evaluate(() => window.standIn.emit());
    await expect(button(page, second!.id, 'Approve')).toBeEnabled();
    await expect(page.getByText(`1 of ${mock.length} checked`)).toBeVisible();
  });

test('a person who may not edit is told so', async ({ page }) => {
  await open(page, { editor: false });
  await expect(page.getByText('only people invited as editors')).toBeVisible();
  await expect(button(page, first!.id, 'Approve')).toBeDisabled();
});

test('after losing the connection, it can be opened again', async ({ page }) => {
  await open(page);
  await expect(button(page, first!.id, 'Approve')).toBeEnabled();
  await page.evaluate(() => window.standIn.end());
  await expect(page.getByText('The connection to the saved decisions was lost.')).toBeVisible();
  await expect(button(page, first!.id, 'Approve')).toBeDisabled();
  await page.getByRole('button', { name: 'Connect again' }).click();
  await expect(button(page, first!.id, 'Approve')).toBeEnabled();
  expect(await page.evaluate(() => window.standIn.subscriptions)).toBe(2);
});

test("the other founder's decision appears without disturbing a note being typed", async ({ page }) => {
  await open(page);
  await button(page, first!.id, 'Needs a fix').click();
  const note = card(page, first!.id).getByLabel('What needs fixing?');
  await note.pressSequentially('Half a no');
  await page.evaluate((docs) => {
    Object.assign(window.standIn.docs, docs);
    window.standIn.emit();
  }, { ...saved(first!.id), ...saved(second!.id) });
  await expect(decision(page, first!.id, 'Approved')).toBeVisible();
  // A name is what a person typed, so it is shown as text.
  await expect(card(page, second!.id)).toContainText('Aya <b>T</b>, 27 Dec 2026');
  await expect(note).toBeFocused();
  await page.keyboard.type('te');
  await expect(note).toHaveValue('Half a note');
});

test('ignores a stored document that is not a decision', async ({ page }) => {
  await open(page, { docs: { ...saved(first!.id, { decision: 'constructor' }), [second!.id]: {} } });
  await expect(button(page, first!.id, 'Approve')).toBeEnabled();
  await expect(page.getByText(`0 of ${mock.length} checked`)).toBeVisible();
});

test('a note that was not saved is still there after a reload', async ({ page }) => {
  await open(page);
  await button(page, second!.id, 'Needs a fix').click();
  await card(page, second!.id).getByLabel('What needs fixing?').fill('Unfinished');
  await page.reload();
  await expect(card(page, second!.id).getByLabel('What needs fixing?')).toHaveValue('Unfinished');
});

test('shows one topic at a time, with its progress', async ({ page }) => {
  const [a, b] = questions.filter((q) => q.topic === secondTopic.id);
  await open(page, { docs: { ...saved(a!.id), ...saved(b!.id, { decision: 'reject' }) } });
  await expect(page.getByText(`2 of ${mock.length} checked`)).toBeVisible();
  await expect(page.getByText('The mock test cannot open yet')).toBeVisible();
  await chooseTopic(page, secondTopic.name);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(secondTopic.name);
  await expect(page.getByRole('heading', { level: 2 })).toBeFocused();
  await expect(page.locator('#progress')).toHaveText(new RegExp(`^1 approved, ${secondTopic.needed} needed`));
  await expect(card(page, a!.id)).toBeVisible();
  await expect(card(page, first!.id)).toBeHidden();
});

test('the filter leaves unchecked questions, and a card just decided stays', async ({ page }) => {
  await open(page, { docs: { ...saved(first!.id), ...saved(second!.id, { fingerprint: 'old' }) } });
  await expect(button(page, second!.id, 'Approve')).toBeEnabled();
  await page.getByLabel('Unchecked only').check();
  await expect(card(page, first!.id)).toBeHidden();
  await button(page, second!.id, 'Approve').click();
  await expect(button(page, second!.id, 'Change')).toBeVisible();
});

test('says when enough questions are approved; landing page questions do not count', async ({ page }) => {
  await open(page, { docs: Object.assign({}, ...mock.map((q) => saved(q.id))) });
  await expect(page.getByText('Enough questions are approved for the mock test to open.')).toBeVisible();
  await expect(page.getByText(`${mock.length} of ${mock.length} checked`)).toBeVisible();
  await chooseTopic(page, 'Landing page');
  await expect(page.locator('#progress')).toHaveText(/^0 of 5 checked/);
  await expect(page.locator('main article:visible')).toHaveCount(5);
});

test('says when the questions do not load, and tries again', async ({ page }) => {
  await open(page);
  await page.route('**/questions.json', (route) => route.abort());
  await page.reload();
  await expect(page.getByText('The questions did not load.')).toBeVisible();
  await page.unroute('**/questions.json');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(card(page, first!.id)).toBeVisible();
});

test('works by keyboard alone', async ({ page }) => {
  await open(page);
  await expect(button(page, first!.id, 'Approve')).toBeEnabled();
  await button(page, first!.id, 'Approve').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Fix this');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(decision(page, first!.id, 'Needs a fix')).toBeVisible();
  await expect(button(page, first!.id, 'Change')).toBeFocused();
});

test('requests nothing from other sites', async ({ page }) => {
  const elsewhere: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('https://review.test/')) elsewhere.push(r.url()); });
  await open(page);
  await page.waitForLoadState('networkidle');
  expect(elsewhere).toEqual([]);
});

for (const colorScheme of ['light', 'dark'] as const)
  test(`has no accessibility problems and fits a 320 px screen (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await open(page, {
      docs: { ...saved(first!.id), ...saved(second!.id, { fingerprint: 'old', decision: 'fix', note: 'x'.repeat(300) }),
        ...saved(questions[3]!.id, { decision: 'reject', note: 'No' }) },
    });
    await button(page, questions[2]!.id, 'Needs a fix').click();
    await button(page, questions[2]!.id, 'Save').click();
    await button(page, first!.id, 'Change').click();
    const { violations, passes } = await new AxeBuilder({ page }).analyze();
    expect(passes.length).toBeGreaterThan(0);
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target.join(' ')) }))).toEqual([]);
    await page.setViewportSize({ width: 320, height: 568 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
