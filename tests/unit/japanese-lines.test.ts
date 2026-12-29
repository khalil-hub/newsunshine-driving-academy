import { expect, test } from 'vitest';
import { cutsWord } from '../e2e/japanese-lines';

const split = (text: string) => text.split('/') as [string, string];

test('finds words, verb endings and numbers that are cut', () => {
  for (const text of [
    '降りるは/ずだった', 'かまいませ/ん。', '渡ろうと/しています', '進む/ことができます', '見えに/くくなります',
    '速度を落と/して', '中央線からは/み出さずに', 'なければならないの/は、', '停車に/ついての標識', '「優先」/の文字',
    '反対の方/向から', '一方/通行の道路', '後/退灯は', '追い/越しを', '渡り/始めた高齢者', '約/2倍に', '午後/8時まで',
    '4月/1日に', '前の6/か月以内', 'けが/人を助ける',
  ]) expect(cutsWord(...split(text)), text).toBe(true);
});

test('allows breaks between phrases', () => {
  for (const text of [
    '踏切では、/一時停止', '標識が/あります。', '自分は/その車の', '中央線から/はみ出さずに', '交差点の/手前で',
    'いつでも/すぐに', '料金を/もう一度', '標識が/「止まれ」', '手前/30メートル以内', '安全に/すれ違う', '運転者が/人を降ろす', '無料で/お試しいただけます',
  ]) expect(cutsWord(...split(text)), text).toBe(false);
});
