/** Words that may start a line after て, で, も, ら and the like, though the browser sees only kana. */
const ownWord =
  /^(すぐ|すべて|そこ|その|それ|そば|この|ここ|こちら|これ|はみ出|はっきり|ひし形|もう|まだ|ほか|いつ|いずれ|まとめ|ゆっくり|ふさ|ふらつ|ぶつか|ぬれ|まぶし|やむ|ずっと|さらに|どち|どの|かか|かけ|こす|つまず|あり|ある|あっ|つえ|お試し)/;

/**
 * Whether a line may not end between two pieces of Japanese text, because a word, a verb with its
 * ending or a number with its unit would be cut. Give the text without the marks \u2060 and \u200b.
 * It knows the wordings on this site, not Japanese as a whole.
 */
export function cutsWord(before: string, after: string): boolean {
  const kana = /^[ぁ-ん]/;
  // けが人 is one word: this が is not a particle.
  if (/けが$/.test(before) && /^人/.test(after)) return true;
  if (/[、。]$/.test(before) || /^[「（]/.test(after)) return false;
  // 午後8時, 約2倍, 9月1日, 6か月
  if (/^[0-9]/.test(after)) return /(約|午前|午後|時速|月|第|[0-9.-])$/.test(before);
  if (/[0-9.]$/.test(before) || /[0-9]か$/.test(before)) return true;
  // A particle after a bracket.
  if (/[」）]$/.test(before)) return kana.test(after);
  if (kana.test(after)) {
    // Not a particle, but part of a word such as はずだった, or a particle that belongs to the next kana.
    if (/は$/.test(before) && /^(ず[だで]|っ|み出|ねて)/.test(after)) return true;
    if (/の$/.test(before) && /^([はがをにも]|で(?!き))/.test(after)) return true;
    if (/に$/.test(before) && /^(しか|つい|つれ|よっ|くく|は|も(?!う))/.test(after)) return true;
    if (/こ$|[^ぁ-ん](で|まで|から)?も$/.test(before) && /^(の|し|っ|う)/.test(after)) return !/^もう/.test(after);
    return !/[のがはをに]$/.test(before) && !ownWord.test(after);
  }
  // Two verbs in one: 追い越す, 向かい合う, 渡り始める. And もう一度.
  if (/(追い|向かい|渡り|移り|切り|行き|落ち|引き|走り|通り|取り|乗り|降り|踏み|立ち|受け|付き|止まり|はみ|もう)$/.test(before))
    return /^(?!出て)[一-龠]/.test(after);
  if (/[ァ-ヶー]$/.test(before) && /^[ァ-ヶー]/.test(after)) return true;
  if (/[一-龠]$/.test(before) && /^[一-龠]/.test(after)) {
    if (/(一方|原動機付)$/.test(before) && /^(通行|自転車)/.test(after)) return true;
    const text = before + after;
    const words = new Intl.Segmenter('ja', { granularity: 'word' }).segment(text);
    return words.containing(before.length)!.index !== before.length;
  }
  return false;
}
