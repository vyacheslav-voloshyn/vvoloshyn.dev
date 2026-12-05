export type RateLimiter = {
  check(key: string): { ok: true } | { ok: false; retryAfterSec: number };
};

// Sliding window kept in this instance's memory. Not shared between
// instances and reset on a cold start.
export function createRateLimiter(o: {
  limit: number;
  windowMs: number;
  maxKeys: number;
  now?: () => number;
}): RateLimiter {
  const now = o.now ?? Date.now;
  // Map iteration follows insertion order, so the first key is the oldest.
  const hits = new Map<string, number[]>();

  return {
    check(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((at) => t - at < o.windowMs);
      if (recent.length >= o.limit) {
        const retryMs = (recent[0] as number) + o.windowMs - t;
        return { ok: false, retryAfterSec: Math.max(1, Math.ceil(retryMs / 1000)) };
      }
      recent.push(t);
      hits.delete(key);
      hits.set(key, recent);
      while (hits.size > o.maxKeys) {
        const oldest = hits.keys().next().value as string;
        hits.delete(oldest);
      }
      return { ok: true };
    },
  };
}

export const contactLimiter = createRateLimiter({
  limit: 3,
  windowMs: 10 * 60 * 1000,
  maxKeys: 5000,
});

// One shared key bounds total volume when addresses are forged.
const GLOBAL_KEY = 'all';
const globalWindow = createRateLimiter({ limit: 30, windowMs: 60 * 60 * 1000, maxKeys: 1 });
export const globalLimiter: RateLimiter = { check: () => globalWindow.check(GLOBAL_KEY) };
