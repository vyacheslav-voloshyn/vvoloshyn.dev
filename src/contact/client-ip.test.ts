import { describe, expect, it } from 'vitest';
import { clientIp } from './client-ip';
import { createRateLimiter } from './rate-limit';

describe('clientIp', () => {
  it('prefers cf-connecting-ip, then x-real-ip, then x-forwarded-for', () => {
    expect(
      clientIp(
        new Headers({
          'cf-connecting-ip': '1.1.1.1',
          'x-real-ip': '2.2.2.2',
          'x-forwarded-for': '3.3.3.3',
        })
      )
    ).toBe('1.1.1.1');
    expect(clientIp(new Headers({ 'x-real-ip': '2.2.2.2', 'x-forwarded-for': '3.3.3.3' }))).toBe(
      '2.2.2.2'
    );
    expect(clientIp(new Headers({ 'x-forwarded-for': '3.3.3.3' }))).toBe('3.3.3.3');
  });

  it('skips headers that are empty after trimming', () => {
    expect(clientIp(new Headers({ 'cf-connecting-ip': ' ', 'x-real-ip': '2.2.2.2' }))).toBe(
      '2.2.2.2'
    );
  });

  it('takes the first entry of x-forwarded-for', () => {
    expect(clientIp(new Headers({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }))).toBe('1.1.1.1');
  });

  it('returns unknown without a usable header', () => {
    expect(clientIp(new Headers())).toBe('unknown');
    expect(clientIp(new Headers({ 'x-real-ip': '  ' }))).toBe('unknown');
  });

  it('returns unknown for a value over 45 characters', () => {
    expect(clientIp(new Headers({ 'cf-connecting-ip': '1'.repeat(46) }))).toBe('unknown');
    expect(clientIp(new Headers({ 'cf-connecting-ip': '1'.repeat(45) }))).toBe('1'.repeat(45));
  });

  it('puts requests without headers in one shared bucket', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 10 });
    expect(limiter.check(clientIp(new Headers())).ok).toBe(true);
    expect(limiter.check(clientIp(new Headers())).ok).toBe(false);
  });
});
