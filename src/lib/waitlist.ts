import type { Locale } from '../i18n';

export type Stage = '' | 'not-started' | 'failed-written' | 'failed-practical';

const timeoutMs = 10_000;

/** Reads the PUBLIC_WAITLIST_ENDPOINT setting. Blank means that sign-ups are closed. Throws on a wrong address. */
export function readEndpoint(setting: string | undefined): string | undefined {
  const value = setting?.trim();
  if (!value) return undefined;
  if (!/^https:\/\//i.test(value) || !URL.canParse(value))
    throw new Error(
      `PUBLIC_WAITLIST_ENDPOINT must be a full https:// address, or empty to close the form. It is now "${value}".`,
    );
  return value;
}

/** The characters allowed before the @, and one part of the domain: the same ASCII rules as browsers use. */
const localPart = /[\w.!#$%&'*+/=?^`{|}~-]+/;
const domainPart = /[a-z\d](?:[a-z\d-]*[a-z\d])?/;
const emailPattern = new RegExp(
  `^${localPart.source}@${domainPart.source}(?:\\.${domainPart.source})+$`,
  'i',
);

/** Catches slips, such as a missing ending or full-width letters. Only a message can prove that an address exists. */
export function isValidEmail(v: string): boolean {
  return emailPattern.test(v.trim());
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
