import { isHoneypotTripped, newRef, validateContact, type ContactMessage } from './schema';
import type { RateLimiter } from './rate-limit';
import type { ContactErrorCode, ContactField } from './types';

export type ContactState =
  | { status: 'idle' }
  | { status: 'invalid'; errors: Partial<Record<ContactField, ContactErrorCode>> }
  | { status: 'sent'; ref: string }
  | { status: 'rate_limited'; retryAfterSec: number }
  | { status: 'failed' };

export async function submitContact(
  raw: Record<string, unknown>,
  deps: {
    ip: string;
    limiter: RateLimiter;
    global: RateLimiter;
    send: (m: ContactMessage) => Promise<void>;
  }
): Promise<ContactState> {
  // A bot gets the same answer as a visitor and nothing is sent.
  if (isHoneypotTripped(raw)) return { status: 'sent', ref: newRef() };

  const parsed = validateContact(raw);
  if (!parsed.ok) return { status: 'invalid', errors: parsed.errors };

  const perIp = deps.limiter.check(deps.ip);
  if (!perIp.ok) return { status: 'rate_limited', retryAfterSec: perIp.retryAfterSec };
  const all = deps.global.check('all');
  if (!all.ok) return { status: 'rate_limited', retryAfterSec: all.retryAfterSec };

  try {
    await deps.send(parsed.value);
  } catch (error) {
    // Only the error type and text: the message body and the address stay out of the log.
    console.error('contact send failed', error instanceof Error ? error.message : 'unknown error');
    return { status: 'failed' };
  }
  return { status: 'sent', ref: parsed.value.ref };
}
