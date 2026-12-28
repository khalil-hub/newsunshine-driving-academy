/**
 * Checks that every article, paragraph, table and sign number cited by a mock question exists in the
 * law in force on e-Gov.
 *
 *   node scripts/check-basis.ts <folder>                      check every question
 *   node scripts/check-basis.ts <folder> --show <question id> print the cited text of one question
 *
 * The laws are downloaded into the folder and reused from there; empty it to fetch them again.
 * Behind a proxy, set NODE_USE_ENV_PROXY=1.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { basisText, basisUrl, laws } from '../src/data/mock/basis.ts';
import { mockQuestions } from '../src/data/mock/questions/index.ts';
import type { Basis } from '../src/data/mock/topics.ts';

/** An element of the law's text, as the e-Gov API gives it. */
export type LawNode = { tag: string; attr?: Record<string, string>; children?: (LawNode | string)[] };

type LawFile = {
  revision_info: { law_revision_id: string; amendment_enforcement_date: string };
  law_full_text: LawNode;
};

/** The text of an element, without the furigana. Drawings are shown by their file name. */
function text(n: LawNode | string): string {
  if (typeof n === 'string') return n;
  if (n.tag === 'Rt') return '';
  if (n.tag === 'Fig') return `[${n.attr?.src}]`;
  const inner = (n.children ?? []).map(text).join('');
  if (n.tag === 'TableColumn') return `${inner} | `;
  return ['Paragraph', 'Item', 'TableRow', 'AppdxTableTitle'].includes(n.tag) ? `${inner}\n` : inner;
}

/** Every element with the tag, leaving out the supplementary provisions, which reuse the numbers. */
function all(n: LawNode | string, tag: string): LawNode[] {
  if (typeof n === 'string' || n.tag === 'SupplProvision') return [];
  return n.tag === tag ? [n] : (n.children ?? []).flatMap((c) => all(c, tag));
}

/**
 * The signs a table row is about: '327-4-2' for a cell ending in （３２７の４の２）, with the name that
 * stands before the number, if any.
 */
function signs(row: LawNode): { item: string; name: string }[] {
  return all(row, 'TableColumn').flatMap((cell) => {
    const m = /^(.*)（([０-９]+(?:の[０-９]+)*)(?:―[^（）]*)?）$/s
      .exec(text(cell).replace(/ \| $/, '').trim());
    return m ? [{ item: m[2]!.normalize('NFKC').replaceAll('の', '-'), name: m[1]! }] : [];
  });
}

/** The text a basis cites, or undefined if the law has no such place. */
export function citedText(law: LawNode, { source, article, paragraph, item }: Basis): string | undefined {
  const table = /^table-([1-6])$/.exec(article)?.[1];
  if (table) {
    if (source !== 'signs' || paragraph) return undefined;
    const title = `別表第${'一二三四五六'[Number(table) - 1]}（`;
    const found = all(law, 'AppdxTable')
      .find((t) => all(t, 'AppdxTableTitle').some((n) => text(n).startsWith(title)));
    if (!found || !item) return found && text(found);
    const rows = all(found, 'TableRow');
    const start = rows.findIndex((r) => signs(r).some((sign) => sign.item === item));
    if (start < 0) return undefined;
    const rest = rows.slice(start + 1);
    if (!all(found, 'Fig').length) {
      // A sign may go on in unnumbered rows.
      const next = rest.findIndex((r) => signs(r).length);
      return [rows[start]!, ...rest.slice(0, next < 0 ? undefined : next)].map(text).join('');
    }
    // In a table of drawings, the drawing is in this row or a later one, and the notes give colours.
    const drawn = rows.slice(start).findIndex((r) => all(r, 'Fig').length);
    const { name } = signs(rows[start]!).find((sign) => sign.item === item)!;
    const notes = all(found, 'Remarks').map(text).join('').split(/(?<=。(?!）)|\n)/)
      .filter((sentence) => sentence.includes(`「${name}」`) || sentence.includes(`「${name}（（`));
    return [...rows.slice(start, start + drawn + 1).map(text), ...notes].join('');
  }
  if (item) return undefined;
  let found = all(law, 'Article').find((a) => a.attr?.Num === article.replaceAll('-', '_'));
  if (found && paragraph)
    found = all(found, 'Paragraph').find((p) => p.attr?.Num === String(paragraph));
  const cited = found && text(found).trim();
  return cited && !/^(第\S+)?\s*削除$/.test(cited) ? cited : undefined;
}

async function load(
  source: keyof typeof laws, folder: string,
): Promise<LawFile & { reused: boolean }> {
  const file = join(folder, `${source}.json`);
  const reused = existsSync(file);
  if (!reused) {
    const url = `https://laws.e-gov.go.jp/api/2/law_data/${laws[source].id}?response_format=json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    const body = await response.text();
    JSON.parse(body);
    writeFileSync(file, body);
  }
  return { ...JSON.parse(readFileSync(file, 'utf8')) as LawFile, reused };
}

async function main([folder, flag, id]: string[]): Promise<void> {
  if (!folder || (flag && (flag !== '--show' || !id)))
    throw new Error('Usage: node scripts/check-basis.ts <folder> [--show <question id>]');
  mkdirSync(folder, { recursive: true });
  const files = {
    act: await load('act', folder),
    order: await load('order', folder),
    signs: await load('signs', folder),
  };
  const find = (b: Basis) => b.source === 'guide'
    ? undefined : citedText(files[b.source].law_full_text, b);

  if (flag) {
    const question = mockQuestions.find((q) => q.id === id);
    if (!question) throw new Error(`No question with the id ${id}`);
    for (const b of question.basis) {
      console.log(`\n${basisText(b, 'en')}\n${basisText(b, 'ja')}\n${basisUrl(b)}\n`);
      console.log(b.source === 'guide' ? 'Read this section in the PDF.' : find(b) ?? 'NOT FOUND');
    }
    console.log('\nDrawings: https://laws.e-gov.go.jp/api/2/attachment/'
      + `${files.signs.revision_info.law_revision_id}?src=<file name in brackets>`);
    return;
  }

  for (const [source, file] of Object.entries(files))
    console.log(`${source}: text in force since ${file.revision_info.amendment_enforcement_date} (${
      file.reused ? 'reused from the folder' : 'downloaded now'})`);
  let missing = 0;
  let byHand = 0;
  for (const q of mockQuestions) for (const b of q.basis) {
    if (b.source === 'guide') {
      byHand++;
      console.log(`${q.id}: check by hand: ${basisText(b, 'en')}`);
    } else if (!find(b)) {
      missing++;
      console.error(`${q.id}: not found: ${basisText(b, 'en')}`);
    }
  }
  console.log(`${mockQuestions.length} questions: ${missing} citations not found, ${
    byHand} guide citations not checked`);
  if (missing) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main(process.argv.slice(2));
