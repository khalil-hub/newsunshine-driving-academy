import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { isValidEmail, readEndpoint, submitWaitlist } from '../../src/lib/waitlist';

const endpoint = 'https://waitlist.test/sign-ups';
const data = { email: 'a@b.jp', stage: 'failed-written', locale: 'ja' } as const;
const replyWith = (status: number) =>
  vi.fn<typeof fetch>(async () => new Response(null, { status }));

describe('isValidEmail', () => {
  test.each([
    'a@b.jp',
    ' a@b.jp ',
    'first.last+tag@sub.example.co.jp',
    "o'neil_1@my-host.example",
    // Some older Japanese phone addresses have dots like these.
    'a..b.@docomo.ne.jp',
  ])('accepts "%s"', (v) => {
    expect(isValidEmail(v)).toBe(true);
  });

  test.each([
    '', '   ', 'a@b', 'a b@c.jp', '@b.jp', 'a@@b.jp', 'a@b..jp', 'a@b.',
    'a@b.jp,', 'a@b.jp。', '<a@b.jp>', 'ａ@b.jp', 'a@ｂ.jp', 'a@b。jp', 'a＠b.jp', 'a,b@c.jp', 'a@-b.jp', 'a@b-.jp',
  ])('rejects "%s"', (v) => {
    expect(isValidEmail(v)).toBe(false);
  });
});

describe('readEndpoint', () => {
  test.each([undefined, '', '  '])('counts "%s" as closed', (v) => {
    expect(readEndpoint(v)).toBeUndefined();
  });

  test.each([endpoint, ` ${endpoint}?a=b `])('accepts "%s"', (v) => {
    expect(readEndpoint(v)).toBe(v.trim());
  });

  test.each(['http://waitlist.test/', 'waitlist.test/sign-ups', '/sign-ups', 'https:waitlist.test', 'https://', 'you@example.com'])(
    'refuses "%s"',
    (v) => {
      expect(() => readEndpoint(v)).toThrow('PUBLIC_WAITLIST_ENDPOINT');
    },
  );

  test('a wrong address stops the build', async () => {
    const outDir = await mkdtemp(join(tmpdir(), 'waitlist-build-'));
    try {
      const build = promisify(execFile)('npx', ['astro', 'build', '--outDir', outDir], {
        env: { ...process.env, PUBLIC_WAITLIST_ENDPOINT: 'waitlist.test/sign-ups' },
      });
      await expect(build).rejects.toMatchObject({
        stderr: expect.stringContaining('PUBLIC_WAITLIST_ENDPOINT must be a full https:// address'),
      });
    } finally {
      await rm(outDir, { recursive: true });
    }
  }, 60_000);
});

describe('submitWaitlist', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    // Whatever the outcome, no timeout may be left running.
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });

  test('posts the sign-up as JSON', async () => {
    const fetchFn = replyWith(200);
    await submitWaitlist(endpoint, data, fetchFn);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe(endpoint);
    expect(init?.method).toBe('POST');
    expect(new Headers(init?.headers).get('Accept')).toBe('application/json');
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json');
    expect(JSON.parse(String(init?.body))).toEqual(data);
  });

  test.each([200, 201, 204])('is ok on %i', async (status) => {
    expect(await submitWaitlist(endpoint, data, replyWith(status))).toBe('ok');
  });

  test.each([400, 404, 500])('fails on %i', async (status) => {
    expect(await submitWaitlist(endpoint, data, replyWith(status))).toBe('failed');
  });

  test('fails when the request is rejected', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline'));
    expect(await submitWaitlist(endpoint, data, fetchFn)).toBe('failed');
  });

  test('gives up after 10 seconds without an answer', async () => {
    const fetchFn = vi.fn<typeof fetch>((_, init) => new Promise((_, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
    }));
    const settled = vi.fn();
    const result = submitWaitlist(endpoint, data, fetchFn).then((r) => (settled(r), r));
    await vi.advanceTimersByTimeAsync(9_999);
    expect(settled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toBe('failed');
  });
});
