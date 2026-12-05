import { isLocale, type Locale } from '@/i18n/locales';
import { TOPIC_IDS, type ContactErrorCode, type ContactField, type TopicId } from './types';

export const LIMITS = {
  name: 100,
  email: 254,
  messageMin: 10,
  messageMax: 2000,
  link: 500,
} as const;

export type ContactMessage = {
  name: string;
  email: string;
  message: string;
  link: string | null;
  topic: TopicId | null;
  locale: Locale;
  ref: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REF = /^TR-\d{4}-\d{2}-\d{4}$/;
// Any whitespace run, line breaks included, becomes one space so a name
// cannot inject mail headers.
const NAME_WHITESPACE = /\s+/g;

function text(raw: Record<string, unknown>, key: string): string {
  const v = raw[key];
  return typeof v === 'string' ? v.trim() : '';
}

function isTopicId(v: string): v is TopicId {
  return (TOPIC_IDS as readonly string[]).includes(v);
}

// new URL() silently drops tab, CR and LF, so whitespace is rejected first.
function isWebUrl(v: string): boolean {
  if (/\s/.test(v)) return false;
  try {
    const { protocol } = new URL(v);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export function newRef(now: Date = new Date()): string {
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const n = 1000 + Math.floor(Math.random() * 9000);
  return `TR-${now.getUTCFullYear()}-${month}-${n}`;
}

export function isHoneypotTripped(raw: Record<string, unknown>): boolean {
  return text(raw, 'company_website') !== '';
}

export function validateContact(
  raw: Record<string, unknown>
):
  | { ok: true; value: ContactMessage }
  | { ok: false; errors: Partial<Record<ContactField, ContactErrorCode>> } {
  const errors: Partial<Record<ContactField, ContactErrorCode>> = {};

  const name = text(raw, 'name').replace(NAME_WHITESPACE, ' ').trim();
  if (name === '') errors.name = 'name_required';
  else if (name.length > LIMITS.name) errors.name = 'name_long';

  const email = text(raw, 'email');
  if (email === '') errors.email = 'email_required';
  else if (email.length > LIMITS.email || !EMAIL.test(email)) errors.email = 'email_invalid';

  // Multipart posts carry textarea line breaks as CRLF; the client counts one character per break.
  const message = text(raw, 'message').replace(/\r\n?/g, '\n');
  if (message.length < LIMITS.messageMin) errors.message = 'message_short';
  else if (message.length > LIMITS.messageMax) errors.message = 'message_long';

  const linkText = text(raw, 'link');
  if (linkText !== '' && (linkText.length > LIMITS.link || !isWebUrl(linkText))) {
    errors.link = 'link_invalid';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const topic = text(raw, 'topic');
  const locale = text(raw, 'locale');
  const ref = text(raw, 'ref');
  return {
    ok: true,
    value: {
      name,
      email,
      message,
      link: linkText === '' ? null : linkText,
      topic: isTopicId(topic) ? topic : null,
      locale: isLocale(locale) ? locale : 'en',
      ref: REF.test(ref) ? ref : newRef(),
    },
  };
}
