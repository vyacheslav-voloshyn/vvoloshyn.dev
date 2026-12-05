import { describe, expect, it } from 'vitest';
import { isHoneypotTripped, LIMITS, newRef, validateContact } from './schema';

const base = {
  name: 'Jana Nováková',
  email: 'jana@studio.cz',
  message: 'Hello, I would like to talk about a project.',
};

function errorsOf(raw: Record<string, unknown>) {
  const r = validateContact(raw);
  if (r.ok) throw new Error('expected errors');
  return r.errors;
}

describe('validateContact', () => {
  it('accepts a complete message', () => {
    const r = validateContact({
      ...base,
      link: 'https://example.com/brief',
      topic: 'websites',
      locale: 'cs',
      ref: 'TR-2026-12-1234',
    });
    expect(r).toEqual({
      ok: true,
      value: {
        ...base,
        link: 'https://example.com/brief',
        topic: 'websites',
        locale: 'cs',
        ref: 'TR-2026-12-1234',
      },
    });
  });

  it('rejects an empty name with name_required', () => {
    expect(errorsOf({ ...base, name: '   ' }).name).toBe('name_required');
    expect(errorsOf({ ...base, name: 42 }).name).toBe('name_required');
  });

  it('rejects a name over the limit with name_long', () => {
    expect(errorsOf({ ...base, name: 'a'.repeat(LIMITS.name + 1) }).name).toBe('name_long');
  });

  it('collapses line breaks in the name', () => {
    const r = validateContact({ ...base, name: 'A\r\nBcc: x@y.cz' });
    expect(r.ok && r.value.name).toBe('A Bcc: x@y.cz');
    const tab = validateContact({ ...base, name: 'A\tB' });
    expect(tab.ok && tab.value.name).toBe('A B');
  });

  it('rejects an empty email with email_required', () => {
    expect(errorsOf({ ...base, email: '' }).email).toBe('email_required');
  });

  it('rejects "jana@studio" with email_invalid', () => {
    expect(errorsOf({ ...base, email: 'jana@studio' }).email).toBe('email_invalid');
  });

  it('rejects an email over 254 characters with email_invalid', () => {
    const email = `${'a'.repeat(250)}@b.cz`;
    expect(errorsOf({ ...base, email }).email).toBe('email_invalid');
  });

  it('checks the message length after trimming', () => {
    expect(errorsOf({ ...base, message: '123456789' }).message).toBe('message_short');
    expect(errorsOf({ ...base, message: `  ${'a'.repeat(9)}  ` }).message).toBe('message_short');
    expect(errorsOf({ ...base, message: '' }).message).toBe('message_short');
    expect(validateContact({ ...base, message: '1234567890' }).ok).toBe(true);
    expect(validateContact({ ...base, message: 'a'.repeat(2000) }).ok).toBe(true);
    expect(errorsOf({ ...base, message: 'a'.repeat(2001) }).message).toBe('message_long');
  });

  it('counts a CRLF or lone CR break as one character', () => {
    const lf = `${'a\n'.repeat(999)}ab`;
    expect(lf.length).toBe(2000);
    expect(validateContact({ ...base, message: lf.replace(/\n/g, '\r\n') }).ok).toBe(true);
    expect(validateContact({ ...base, message: lf.replace(/\n/g, '\r') }).ok).toBe(true);
    const over = `${lf}\r\nb`;
    expect(errorsOf({ ...base, message: over }).message).toBe('message_long');
    const result = validateContact({ ...base, message: 'one\r\ntwo\rthree' });
    expect(result.ok && result.value.message).toBe('one\ntwo\nthree');
  });

  it('rejects a javascript: link with link_invalid', () => {
    expect(errorsOf({ ...base, link: 'javascript:alert(1)' }).link).toBe('link_invalid');
    expect(errorsOf({ ...base, link: 'not a url' }).link).toBe('link_invalid');
    expect(errorsOf({ ...base, link: 'ftp://example.com' }).link).toBe('link_invalid');
  });

  it('rejects whitespace inside a link with link_invalid', () => {
    expect(errorsOf({ ...base, link: 'https://a.cz/\r\nBcc: x' }).link).toBe('link_invalid');
    expect(errorsOf({ ...base, link: 'https://a.cz/a b' }).link).toBe('link_invalid');
  });

  it('accepts an email of 254 and a link of 500 characters', () => {
    const email = `${'a'.repeat(249)}@b.cz`;
    const link = `https://a.cz/${'a'.repeat(487)}`;
    expect(email).toHaveLength(LIMITS.email);
    expect(link).toHaveLength(LIMITS.link);
    expect(validateContact({ ...base, email, link }).ok).toBe(true);
  });

  it('rejects a link over 500 characters with link_invalid', () => {
    const link = `https://example.com/${'a'.repeat(LIMITS.link)}`;
    expect(errorsOf({ ...base, link }).link).toBe('link_invalid');
  });

  it('treats an empty link as null', () => {
    for (const link of ['', '  ', undefined]) {
      const r = validateContact({ ...base, link });
      expect(r.ok && r.value.link).toBeNull();
    }
  });

  it('drops an unknown topic to null', () => {
    const r = validateContact({ ...base, topic: 'hire-me' });
    expect(r.ok && r.value.topic).toBeNull();
  });

  it('falls back to en for an unknown locale', () => {
    const r = validateContact({ ...base, locale: 'uk' });
    expect(r.ok && r.value.locale).toBe('en');
  });

  it('replaces a malformed ref', () => {
    const r = validateContact({ ...base, ref: 'nope' });
    expect(r.ok && r.value.ref).toMatch(/^TR-\d{4}-\d{2}-\d{4}$/);
    expect(r.ok && r.value.ref).not.toBe('nope');
  });

  it('reports every failing field at once', () => {
    expect(errorsOf({})).toEqual({
      name: 'name_required',
      email: 'email_required',
      message: 'message_short',
    });
  });
});

describe('isHoneypotTripped', () => {
  it('is true for a filled company_website', () => {
    expect(isHoneypotTripped({ company_website: 'x' })).toBe(true);
  });
  it('is false for an empty or missing field', () => {
    expect(isHoneypotTripped({ company_website: '' })).toBe(false);
    expect(isHoneypotTripped({})).toBe(false);
  });
});

describe('newRef', () => {
  it('formats the date and a number from 1000 to 9999', () => {
    for (let i = 0; i < 200; i++) {
      const ref = newRef(new Date(Date.UTC(2026, 11, 5)));
      expect(ref).toMatch(/^TR-2026-12-\d{4}$/);
      const n = Number(ref.slice(-4));
      expect(n).toBeGreaterThanOrEqual(1000);
      expect(n).toBeLessThanOrEqual(9999);
    }
  });
});
