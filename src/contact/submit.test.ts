import { describe, expect, it, vi } from 'vitest';
import { createRateLimiter } from './rate-limit';
import { submitContact } from './submit';

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'Hello, I would like to talk about a project.',
  topic: 'websites',
  locale: 'cs',
  ref: 'TR-2026-12-1234',
};

function deps(over: { send?: () => Promise<void> } = {}) {
  const send = vi.fn(over.send ?? (async () => {}));
  return {
    send,
    d: {
      ip: '203.0.113.7',
      limiter: createRateLimiter({ limit: 3, windowMs: 600_000, maxKeys: 10 }),
      global: createRateLimiter({ limit: 100, windowMs: 600_000, maxKeys: 1 }),
      send,
    },
  };
}

describe('submitContact', () => {
  it('honeypot returns sent and never calls send', async () => {
    const { d, send } = deps();
    const r = await submitContact({ ...valid, company_website: 'http://spam.example' }, d);
    expect(r.status).toBe('sent');
    expect(send).not.toHaveBeenCalled();
  });

  it('invalid input returns field errors and leaves the limit untouched', async () => {
    const { d, send } = deps();
    for (let i = 0; i < 5; i++) {
      expect(await submitContact({ ...valid, email: 'nope' }, d)).toEqual({
        status: 'invalid',
        errors: { email: 'email_invalid' },
      });
    }
    expect((await submitContact(valid, d)).status).toBe('sent');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('the 4th valid message from one address is rate_limited', async () => {
    const { d, send } = deps();
    for (let i = 0; i < 3; i++) expect((await submitContact(valid, d)).status).toBe('sent');
    const r = await submitContact(valid, d);
    expect(r).toMatchObject({ status: 'rate_limited' });
    expect(send).toHaveBeenCalledTimes(3);
  });

  it('the global limiter also stops a message', async () => {
    const { d } = deps();
    d.global = createRateLimiter({ limit: 1, windowMs: 600_000, maxKeys: 1 });
    expect((await submitContact(valid, d)).status).toBe('sent');
    expect((await submitContact(valid, { ...d, ip: '198.51.100.1' })).status).toBe('rate_limited');
  });

  it('a send failure returns failed', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { d } = deps({
      send: async () => {
        throw new Error('smtp down');
      },
    });
    expect(await submitContact(valid, d)).toEqual({ status: 'failed' });
    expect(JSON.stringify(error.mock.calls)).not.toContain('ada@example.com');
    error.mockRestore();
  });

  it('passes locale and ref to send', async () => {
    const { d, send } = deps();
    const r = await submitContact(valid, d);
    expect(r).toEqual({ status: 'sent', ref: 'TR-2026-12-1234' });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({ locale: 'cs', ref: 'TR-2026-12-1234' })
    );
  });
});
