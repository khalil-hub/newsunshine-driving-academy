/**
 * Picks the parts of a font that a text needs. A Japanese font comes in over 100 files, each for some
 * characters, and describing them all would add about 80 KB to every page.
 */
export function facesFor(css: string, text: string, fileUrl: (file: string) => string): string {
  const characters = [...new Set(text)].map((c) => c.codePointAt(0)!);
  return (css.match(/@font-face\s*\{[^}]*\}/g) ?? [])
    .filter((face) => {
      const list = /unicode-range:\s*([^;}]+)/.exec(face)?.[1];
      if (!list) return true;
      const ranges = list.split(',').map((range) => {
        const [from, to = from] = range.trim().slice(2).split('-') as [string, string?];
        return [parseInt(from, 16), parseInt(to, 16)] as const;
      });
      return characters.some((c) => ranges.some(([from, to]) => c >= from && c <= to));
    })
    .map((face) => face.replace(/url\(\.\/files\/([^)]+)\)/g, (_, file: string) => `url(${fileUrl(file)})`))
    .join('\n');
}
