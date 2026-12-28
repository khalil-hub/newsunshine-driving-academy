import { en } from './en';
import { ja } from './ja';
import type { Copy, Locale } from './types';

export type { Copy, Locale } from './types';

const copy: Record<Locale, Copy> = { en, ja };

export const locales: Locale[] = ['en', 'ja'];

export function getCopy(locale: Locale): Copy {
  return copy[locale];
}

/** Site path in the given language, e.g. ('ja', 'privacy/') -> '/ja/privacy/'. */
export function localePath(locale: Locale, path = ''): string {
  const base = locale === 'en' ? '/' : `/${locale}/`;
  return base + path.replace(/^\/+/, '');
}
