import type { Locale } from '../../i18n/types';
import type { Basis } from './topics.ts';

export const laws = {
  act: { id: '335AC0000000105', name: { en: 'Road Traffic Act', ja: '道路交通法' } },
  order: {
    id: '335CO0000000270',
    name: { en: 'Road Traffic Act Enforcement Order', ja: '道路交通法施行令' },
  },
  signs: {
    id: '335M50004002003',
    name: { en: 'Order on Road Signs', ja: '道路標識、区画線及び道路\u2060標示に関する命令' },
  },
};

/** The National Public Safety Commission's guide. Its address changes when it is amended. */
const guide = {
  url: 'https://www.npa.go.jp/bureau/traffic/20261106kyousoku.pdf',
  name: { en: 'Rules of the Road', ja: '交通の方法に関する教則' },
};

/** The number of an appended table of the Order on Road Signs, for an article such as 'table-1'. */
const tableNumber = (article: string) => /^table-([1-6])$/.exec(article)?.[1];

/** The law and the place in it, such as "Road Traffic Act Art. 38(1)". */
export function basisText({ source, article, paragraph, item }: Basis, locale: Locale): string {
  const [first, ...branches] = article.split('-');
  if (source === 'guide') {
    const section = branches[0];
    return locale === 'en'
      ? `${guide.name.en} Ch. ${first}${section ? `, Sec. ${section}` : ''}${
        paragraph ? `, item ${paragraph}` : ''}`
      : `${guide.name.ja} 第\u2060${first}章${section ? `第${section}節` : ''}${
        paragraph ? `の項目${paragraph}` : ''}`;
  }
  const name = laws[source].name[locale];
  const table = tableNumber(article);
  if (table)
    return locale === 'en'
      ? `${name} Table ${table}${item ? `, No. ${item}` : ''}`
      : `${name} 別表\u2060第${'一二三四五六'[Number(table) - 1]}${
        item ? `（${item.replaceAll('-', 'の')}）` : ''}`;
  return locale === 'en'
    ? `${name} Art. ${article}${paragraph ? `(${paragraph})` : ''}`
    : `${name} 第\u2060${first}条${branches.map((n) => `の${n}`).join('')}${
      paragraph ? `第${paragraph}項` : ''}`;
}

/** The official text: the article, paragraph or appended table on e-Gov, or the whole guide. */
export function basisUrl({ source, article, paragraph }: Basis): string {
  if (source === 'guide') return guide.url;
  const table = tableNumber(article);
  const anchor = table ? `Mpat_${table}` : `Mp-At_${article.replaceAll('-', '_')}${paragraph ? `-Pr_${paragraph}` : ''}`;
  return `https://laws.e-gov.go.jp/law/${laws[source].id}#${anchor}`;
}
