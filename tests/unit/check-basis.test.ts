import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, expect, test } from 'vitest';
import { citedText, type LawNode } from '../../scripts/check-basis';
import { mockQuestions } from '../../src/data/mock/questions/index';

const node = (tag: string, children: (LawNode | string)[], Num?: string): LawNode =>
  ({ tag, attr: Num ? { Num } : {}, children });
const row = (...cells: string[]) => node('TableRow', cells.map((c) => node('TableColumn', [c])));

const law = node('Law', [
  node('MainProvision', [
    node('Article', [node('Paragraph', ['一項'], '1'), node('Paragraph', ['二項'], '2')], '38'),
    node('Article', [node('Paragraph', ['枝番号'], '1')], '71_4'),
    node('Article', ['削除'], '39'),
  ]),
  node('SupplProvision', [node('Article', ['附則'], '99')]),
  node('AppdxTable', [
    node('AppdxTableTitle', ['別表第一（第二条関係）']),
    row('一時停止', '（３３０―Ａ・Ｂ）', '一時停止すべきこと'),
    row('普通自転車専用通行帯', '（３２７の４の２）', '通行帯'),
    row('備考', '「一時停止（（３３１））」を除く。'),
  ]),
  node('AppdxTable', [
    node('AppdxTableTitle', ['別表第二（第三条関係）']),
    row('一時停止（３３０―Ａ）', '歩行者等通行止め（３３１）'),
    node('TableRow', [node('TableColumn', [{ tag: 'Fig', attr: { src: '179.jpg' } }])]),
    row('歩行者等横断禁止（３３２）'),
    node('Remarks', ['「一時停止」は（図示に限る。）、地を赤色とする。「歩行者等横断禁止」は、地を白色とする。']),
  ]),
]);

test('finds an article and a paragraph', () => {
  expect(citedText(law, { source: 'act', article: '38' })).toContain('一項');
  const second = citedText(law, { source: 'act', article: '38', paragraph: 2 });
  expect(second).toContain('二項');
  expect(second).not.toContain('一項');
  expect(citedText(law, { source: 'act', article: '71-4' })).toContain('枝番号');
});

test('finds nothing for an article or paragraph that is not in force', () => {
  expect(citedText(law, { source: 'act', article: '37' })).toBeUndefined();
  expect(citedText(law, { source: 'act', article: '38', paragraph: 3 })).toBeUndefined();
  expect(citedText(law, { source: 'act', article: '39' })).toBeUndefined();
  expect(citedText(law, { source: 'act', article: '99' })).toBeUndefined();
});

test('finds a table and the row of an item', () => {
  expect(citedText(law, { source: 'signs', article: 'table-1' })).toContain('一時停止すべきこと');
  const item = citedText(law, { source: 'signs', article: 'table-1', item: '330' });
  expect(item).toContain('一時停止すべきこと');
  expect(item).not.toContain('通行帯');
  expect(citedText(law, { source: 'signs', article: 'table-1', item: '327-4-2' })).toContain('通行帯');
});

test('shows the drawing of a sign and the notes that name it', () => {
  const drawing = citedText(law, { source: 'signs', article: 'table-2', item: '330' });
  expect(drawing).toContain('179.jpg');
  expect(drawing).toContain('地を赤色とする');
  expect(drawing).not.toContain('地を白色とする');
  expect(drawing).not.toContain('３３２');
});

test('finds nothing for a table or item that does not exist', () => {
  expect(citedText(law, { source: 'signs', article: 'table-3' })).toBeUndefined();
  expect(citedText(law, { source: 'signs', article: 'table-1', item: '331' })).toBeUndefined();
  expect(citedText(law, { source: 'signs', article: 'table-1', item: '327-4' })).toBeUndefined();
});

test('refuses an item without a table, and a paragraph with one', () => {
  expect(citedText(law, { source: 'signs', article: '38', item: '330' })).toBeUndefined();
  expect(citedText(law, { source: 'signs', article: 'table-1', paragraph: 1 })).toBeUndefined();
  expect(citedText(law, { source: 'act', article: 'table-1' })).toBeUndefined();
});

const folders: string[] = [];
afterAll(() => folders.forEach((f) => rmSync(f, { recursive: true })));

/** A folder with invented laws that hold every place the questions cite, except those left out. */
function lawFolder(leaveOut?: string): string {
  const folder = mkdtempSync(join(tmpdir(), 'laws-'));
  folders.push(folder);
  for (const source of ['act', 'order', 'signs'] as const) {
    const cited = mockQuestions.flatMap((q) => q.basis).filter((b) => b.source === source);
    const articles = [...new Set(cited.map((b) => b.article))].filter((a) => a !== leaveOut);
    const children = articles.map((a) => a.startsWith('table-')
      ? node('AppdxTable', [
        node('AppdxTableTitle', [`別表第${'一二三四五六'[Number(a.slice(-1)) - 1]}（`]),
        ...cited.filter((b) => b.article === a && b.item).map((b) => row(`（${b.item!
          .replace(/\d/g, (d) => '０１２３４５６７８９'[Number(d)]!).replaceAll('-', 'の')}）`)),
      ])
      : node('Article', cited.filter((b) => b.article === a)
        .map((b) => node('Paragraph', ['本文'], String(b.paragraph ?? 1))), a.replaceAll('-', '_')));
    writeFileSync(join(folder, `${source}.json`), JSON.stringify({
      revision_info: { law_revision_id: 'x', amendment_enforcement_date: '2026-01-01' },
      law_full_text: node('Law', children),
    }));
  }
  return folder;
}

const run = (folder: string) =>
  spawnSync(process.execPath, ['scripts/check-basis.ts', folder], { encoding: 'utf8' });

test('the script passes when every citation exists, and counts what it cannot check', () => {
  const guide = mockQuestions.flatMap((q) => q.basis).filter((b) => b.source === 'guide').length;
  const { status, stdout } = run(lawFolder());
  expect(status).toBe(0);
  expect(stdout).toContain('0 citations not found');
  expect(stdout).toContain(`${guide} guide citations not checked`);
  expect(stdout).toContain('act: text in force since 2026-01-01 (reused from the folder)');
});

test('the script fails and names the question when a citation does not exist', () => {
  const { status, stderr } = run(lawFolder('43'));
  expect(status).toBe(1);
  expect(stderr).toContain('signs-stop: not found: Road Traffic Act Art. 43');
});
