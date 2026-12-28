import type { Locale } from '../../i18n/types';

/** The test's subjects, each with the number of its questions in one test. */
export const topics = [
  { id: 'signs', perTest: 8, name: { en: 'Signs and road markings', ja: '標識と道路\u2060標示' } },
  { id: 'signals', perTest: 5, name: { en: 'Traffic lights and police signals', ja: '信号と警察官の手信号' } },
  { id: 'intersections', perTest: 7, name: { en: 'Intersections and right of way', ja: '交差点と優先\u2060関係' } },
  { id: 'pedestrians', perTest: 6, name: { en: 'Pedestrians, bicycles and crossings', ja: '歩行者・自転車と横断歩道' } },
  { id: 'speed', perTest: 5, name: { en: 'Speed and following distance', ja: '速度と車間距離' } },
  { id: 'lanes', perTest: 6, name: { en: 'Lanes, turning and overtaking', ja: '車線・右左折・追い越し' } },
  { id: 'stopping', perTest: 6, name: { en: 'Stopping and parking', ja: '停車と駐車' } },
  { id: 'special', perTest: 4, name: { en: 'Railway crossings, hills, night and expressways', ja: '踏切・坂道・夜間・高速\u2060道路' } },
  { id: 'duties', perTest: 3, name: { en: 'Driver duties, alcohol and accidents', ja: '運転者の義務・飲酒・事故' } },
] as const;

export type TopicId = (typeof topics)[number]['id'];

export type Basis = {
  /** The Road Traffic Act, its Enforcement Order, the Order on Road Signs, or the police guide. */
  source: 'act' | 'order' | 'signs' | 'guide';
  /**
   * The article number, with a hyphen for a branch article: '71-4' is Art. 71-4 (第71条の4).
   * For the guide, the chapter and section: '5-3' is chapter 5, section 3.
   * For an appended table of the Order on Road Signs, 'table-1' to 'table-6' (別表第一 to 別表第六).
   */
  article: string;
  /** The paragraph of an article, or the numbered item of a guide section. */
  paragraph?: number;
  /** The official number of a sign or marking in a table: '327-4-2' is （３２７の４の２）. */
  item?: string;
};

export type MockQuestion = {
  id: string;
  topic: TopicId;
  answer: boolean;
  basis: Basis[];
  statement: Record<Locale, string>;
  explanation: Record<Locale, string>;
};
