import type { Locale } from '../i18n';

export type Stage = '' | 'not-started' | 'failed-written' | 'failed-practical';

const timeoutMs = 10_000;

/** Catches slips, such as a missing @ or ending. Only a message can prove that an address exists. */
export function isValidEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v.trim());
}

/** Sends one sign-up. Never throws: anything but a 2xx answer within the time limit is 'failed'. */
export async function submitWaitlist(
  endpoint: string,
  data: { email: string; stage: Stage; locale: Locale },
  fetchFn: typeof fetch = fetch,
): Promise<'ok' | 'failed'> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchFn(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    return response.ok ? 'ok' : 'failed';
  } catch {
    return 'failed';
  } finally {
    clearTimeout(timer);
  }
}
