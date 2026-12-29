import { execSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { mockQuestions } from '../../src/data/mock/questions/index';
import { getCopy } from '../../src/i18n';

/** A copy of the project, so that no .env file is ever written in the real one. */
const copy = mkdtempSync(join(tmpdir(), 'env-file-build-'));

beforeAll(() => {
  const project = fileURLToPath(new URL('../../', import.meta.url));
  for (const name of ['src', 'public', 'astro.config.mjs', 'package.json', 'tsconfig.json'])
    cpSync(join(project, name), join(copy, name), { recursive: true });
  symlinkSync(join(project, 'node_modules'), join(copy, 'node_modules'), 'junction');
  // As in a clone that has no approvals yet: whatever is approved, only drafts could be shown.
  writeFileSync(join(copy, 'src/data/mock/approvals.json'), '{}\n');
  for (const name of ['.env', '.env.local', '.env.production', '.env.production.local'])
    writeFileSync(join(copy, name), 'MOCK_DRAFTS=1\n');
});
afterAll(() => rmSync(copy, { recursive: true, force: true }));

/** Runs an npm script in the copy, from a shell that sets none of the build's own variables. */
function build(script: string, folder: string): { page: string; all: string } {
  const { MOCK_DRAFTS: _, NODE_ENV: __, ...env } = process.env;
  execSync(`npm run ${script}`, { cwd: copy, env, stdio: 'pipe' });
  const read = (name: string) => readFileSync(join(copy, folder, name), 'utf8');
  const files = readdirSync(join(copy, folder), { recursive: true }).map(String);
  return {
    page: read('mock/index.html'),
    all: files.filter((f) => /\.(html|js)$/.test(f)).map(read).join('\n'),
  };
}

const { closed, draftsLabel } = getCopy('en').mock;
const drafted = (text: string) => mockQuestions.filter((q) => text.includes(q.id)).length;

test('MOCK_DRAFTS=1 in an env file does not open a normal build', { timeout: 60_000 }, () => {
  const { page, all } = build('build', 'dist');
  expect(page).toContain(closed.status);
  expect(all).not.toContain(draftsLabel);
  expect(drafted(all)).toBe(0);
});

test('the drafts build still works beside such a file', { timeout: 60_000 }, () => {
  const { page } = build('build:drafts', 'dist-drafts');
  expect(page).toContain(draftsLabel);
  expect(drafted(page)).toBe(mockQuestions.length);
});
