'use server';

import { headers } from 'next/headers';
import { clientIp } from './client-ip';
import { sendContactMail } from './mail';
import { contactLimiter, globalLimiter } from './rate-limit';
import { submitContact, type ContactState } from './submit';

export async function submitContactAction(
  _prev: ContactState,
  formData: FormData
): Promise<ContactState> {
  return submitContact(Object.fromEntries(formData), {
    ip: clientIp(await headers()),
    limiter: contactLimiter,
    global: globalLimiter,
    send: sendContactMail,
  });
}
