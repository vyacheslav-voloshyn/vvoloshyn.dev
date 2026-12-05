import nodemailer, { type Transporter } from 'nodemailer';
import { CONTACT } from '@/content/contact';
import type { ContactMessage } from './schema';

const SUBJECT_PREFIX = '[vvoloshyn.dev]';

function singleLine(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

export function buildMail(
  m: ContactMessage,
  env: { from: string; to: string }
): {
  from: string;
  to: string;
  replyTo: { address: string };
  subject: string;
  text: string;
} {
  const topic = m.topic === null ? 'No topic' : CONTACT.topics[m.topic].title.en;
  const text = [
    `From: ${m.name}`,
    `Reply to: ${m.email}`,
    `Topic: ${topic}`,
    `Link: ${m.link ?? '-'}`,
    `Reply in: ${m.locale.toUpperCase()}`,
    `Ref: ${m.ref}`,
    '',
    m.message,
  ].join('\n');
  return {
    from: env.from,
    to: env.to,
    // An object, so Nodemailer never parses the visitor's address as an address list.
    replyTo: { address: m.email },
    subject: singleLine(`${SUBJECT_PREFIX} ${topic}: ${m.name} (${m.ref})`),
    text,
  };
}

function requireEnv(name: 'GMAIL_USER' | 'GMAIL_APP_PASSWORD' | 'ADMIN_EMAIL'): string {
  const v = process.env[name];
  if (v === undefined || v === '') throw new Error(`${name} is not set`);
  return v;
}

// Created on first use so that the build needs no mail variables.
let transport: Transporter | null = null;

export async function sendContactMail(m: ContactMessage): Promise<void> {
  if (process.env.CONTACT_DRY_RUN === '1') {
    console.info(`contact dry run: ${buildMail(m, { from: '', to: '' }).subject}`);
    return;
  }
  const user = requireEnv('GMAIL_USER');
  const pass = requireEnv('GMAIL_APP_PASSWORD');
  const to = requireEnv('ADMIN_EMAIL');
  transport ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  await transport.sendMail(buildMail(m, { from: user, to }));
}
