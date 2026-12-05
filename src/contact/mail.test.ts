import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildMail, sendContactMail } from './mail';
import type { ContactMessage } from './schema';

const base: ContactMessage = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  message: 'First line\nSecond line',
  link: 'https://example.com/brief',
  topic: 'websites',
  locale: 'en',
  ref: 'TR-2026-12-1234',
};
const env = { from: 'sender@example.com', to: 'admin@example.com' };

describe('buildMail', () => {
  it('subject has no line break', () => {
    const mail = buildMail({ ...base, name: 'Ada\r\nBcc: x@example.com' }, env);
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });

  it('subject uses the English topic title or "No topic"', () => {
    expect(buildMail(base, env).subject).toBe(
      '[vvoloshyn.dev] Websites and web apps: Ada Lovelace (TR-2026-12-1234)'
    );
    expect(buildMail({ ...base, topic: null }, env).subject).toContain('No topic: Ada');
  });

  it('text contains "Reply in: CS" for a Czech page', () => {
    const { text } = buildMail({ ...base, locale: 'cs' }, env);
    expect(text).toContain('Reply in: CS');
    expect(text.split('\n').slice(0, 6)).toEqual([
      'From: Ada Lovelace',
      'Reply to: ada@example.com',
      'Topic: Websites and web apps',
      'Link: https://example.com/brief',
      'Reply in: CS',
      'Ref: TR-2026-12-1234',
    ]);
    expect(text.endsWith('\n\nFirst line\nSecond line')).toBe(true);
  });

  it('replyTo is the visitor address and to is the admin address', () => {
    const mail = buildMail(base, env);
    expect(mail.replyTo).toEqual({ address: 'ada@example.com' });
    expect(mail.to).toBe('admin@example.com');
    expect(mail.from).toBe('sender@example.com');
  });
});

describe('sendContactMail', () => {
  const saved = {
    dry: process.env.CONTACT_DRY_RUN,
    user: process.env.GMAIL_USER,
    vercel: process.env.VERCEL_ENV,
  };
  afterEach(() => {
    for (const [key, v] of [
      ['CONTACT_DRY_RUN', saved.dry],
      ['GMAIL_USER', saved.user],
      ['VERCEL_ENV', saved.vercel],
    ] as const) {
      if (v === undefined) delete process.env[key];
      else process.env[key] = v;
    }
  });

  it('rejects when GMAIL_USER is missing', async () => {
    delete process.env.CONTACT_DRY_RUN;
    delete process.env.GMAIL_USER;
    await expect(sendContactMail(base)).rejects.toThrow('GMAIL_USER');
  });

  it('tags a missing variable with the code ENOCONFIG', async () => {
    delete process.env.CONTACT_DRY_RUN;
    delete process.env.GMAIL_USER;
    await expect(sendContactMail(base)).rejects.toMatchObject({ code: 'ENOCONFIG' });
  });

  it('ignores the dry-run flag in production', async () => {
    process.env.CONTACT_DRY_RUN = '1';
    process.env.VERCEL_ENV = 'production';
    delete process.env.GMAIL_USER;
    await expect(sendContactMail(base)).rejects.toThrow('GMAIL_USER');
  });

  it('resolves without connecting in dry-run mode', async () => {
    process.env.CONTACT_DRY_RUN = '1';
    delete process.env.GMAIL_USER;
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    await expect(sendContactMail(base)).resolves.toBeUndefined();
    expect(info).toHaveBeenCalledWith(expect.stringContaining(buildMail(base, env).subject));
    info.mockRestore();
  });
});
