import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rate-limit';

function make(over: Partial<Parameters<typeof createRateLimiter>[0]> = {}) {
  let t = 1_000_000;
  const limiter = createRateLimiter({
    limit: 3,
    windowMs: 600_000,
    maxKeys: 5000,
    now: () => t,
    ...over,
  });
  return { limiter, advance: (ms: number) => (t += ms) };
}

describe('createRateLimiter', () => {
  it('allows 3 and blocks the 4th within the window', () => {
    const { limiter, advance } = make();
    for (let i = 0; i < 3; i++) {
      expect(limiter.check('a')).toEqual({ ok: true });
      advance(1000);
    }
    const r = limiter.check('a');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.retryAfterSec).toBeGreaterThanOrEqual(1);
      expect(r.retryAfterSec).toBeLessThanOrEqual(600);
    }
  });

  it('allows again after the window', () => {
    const { limiter, advance } = make();
    for (let i = 0; i < 3; i++) limiter.check('a');
    expect(limiter.check('a').ok).toBe(false);
    advance(600_001);
    expect(limiter.check('a')).toEqual({ ok: true });
  });

  it('does not count blocked attempts against the window', () => {
    const { limiter, advance } = make();
    for (let i = 0; i < 3; i++) limiter.check('a');
    advance(300_000);
    for (let i = 0; i < 10; i++) limiter.check('a');
    advance(300_001);
    expect(limiter.check('a')).toEqual({ ok: true });
  });

  it('keeps keys independent', () => {
    const { limiter } = make();
    for (let i = 0; i < 3; i++) limiter.check('a');
    expect(limiter.check('a').ok).toBe(false);
    expect(limiter.check('b')).toEqual({ ok: true });
  });

  it('evicts the oldest key beyond maxKeys', () => {
    const { limiter } = make({ limit: 1, maxKeys: 2 });
    limiter.check('a');
    limiter.check('b');
    expect(limiter.check('a').ok).toBe(false);
    limiter.check('c');
    expect(limiter.check('a')).toEqual({ ok: true });
  });
});
