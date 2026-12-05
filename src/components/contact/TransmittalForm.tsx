'use client';

import { flushSync } from 'react-dom';
import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { CONTACT } from '@/content/contact';
import { SITE } from '@/content/site';
import { submitContactAction } from '@/contact/actions';
import { LIMITS, newRef, validateContact } from '@/contact/schema';
import type { ContactState } from '@/contact/submit';
import { TOPIC_IDS, type ContactErrorCode, type ContactField, type TopicId } from '@/contact/types';
import { plural } from '@/i18n/format';
import type { Locale } from '@/i18n/locales';

import styles from './Contact.module.css';

const FORM_ID = 'cf';
const REF_PLACEHOLDER = 'TR-0000-00-0000';
const DATE_PLACEHOLDER = '0000-00-00';
/** Shown in the From cell while the name is empty. */
const EMPTY = '–';
const FIELD_ORDER: ContactField[] = ['name', 'email', 'message', 'link'];

const noSubscription = () => () => {};

/** A rejected action (network loss, a gateway timeout) becomes the failed state, so the form keeps what was typed. */
async function submit(prev: ContactState, formData: FormData): Promise<ContactState> {
  try {
    return await submitContactAction(prev, formData);
  } catch {
    return { status: 'failed' };
  }
}

const TopicContext = createContext<{ topic: TopicId | null; setTopic: (t: TopicId) => void }>({
  topic: null,
  setTopic: () => {},
});

/** Holds the chosen topic: the radios sit in the left column, the live title block in the form. */
export function ContactProvider({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState<TopicId | null>(null);
  return <TopicContext.Provider value={{ topic, setTopic }}>{children}</TopicContext.Provider>;
}

export function TopicFields({ locale }: { locale: Locale }) {
  const { topic, setTopic } = useContext(TopicContext);
  return (
    <fieldset className={styles.topics}>
      <legend>{CONTACT.topicsLegend[locale]}</legend>
      {TOPIC_IDS.map((id) => (
        <label key={id}>
          <input
            type="radio"
            name="topic-choice"
            value={id}
            checked={topic === id}
            onChange={() => setTopic(id)}
          />
          <b>{CONTACT.topics[id].title[locale]}</b>
          <span>{CONTACT.topics[id].line[locale]}</span>
        </label>
      ))}
    </fieldset>
  );
}

type Errors = Partial<Record<ContactField, ContactErrorCode>>;

const MAX: Partial<Record<ContactErrorCode, number>> = {
  name_long: LIMITS.name,
  message_long: LIMITS.messageMax,
  link_invalid: LIMITS.link,
};

function errorText(code: ContactErrorCode, locale: Locale): string {
  return CONTACT.errors[code][locale].replace('{max}', String(MAX[code] ?? ''));
}

const LABEL = 'lab text-ink-2 leading-none!';
const FIELD =
  'text-ink w-full border-0 border-b-[1.5px] border-hair bg-transparent px-0 py-2 text-[16px]/[1.4] transition-colors duration-200 hover:border-ink-2 focus:border-pencil aria-[invalid=true]:border-pencil';

export function TransmittalForm({ locale }: { locale: Locale }) {
  const f = CONTACT.form;
  const [state, formAction, pending] = useActionState<ContactState, FormData>(submit, {
    status: 'idle',
  });
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);

  const { topic } = useContext(TopicContext);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  // False in the server HTML and while hydrating, true after.
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  );
  // Set once hydrated so the server and the first client render agree.
  const [ref, setRef] = useState('');
  const [date, setDate] = useState('');
  // The state whose stamp was dismissed with "Write another".
  const [dismissed, setDismissed] = useState<ContactState | null>(null);
  const [seen, setSeen] = useState<ContactState>(state);

  if (hydrated && date === '') {
    const now = new Date();
    setRef(newRef(now));
    setDate(now.toISOString().slice(0, 10));
  }

  if (state !== seen) {
    setSeen(state);
    if (state.status === 'invalid') setErrors(state.errors);
  }
  const stamped = state.status === 'sent' && dismissed !== state;

  useEffect(() => {
    if (state.status === 'sent') againRef.current?.focus();
    if (state.status === 'invalid') {
      const first = FIELD_ORDER.find((k) => state.errors[k]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }, [state]);

  // The form body is inert while the stamp shows, so the focus moves once it is back.
  useEffect(() => {
    if (dismissed) messageRef.current?.focus();
  }, [dismissed]);

  function check(values: Record<string, string>): Errors {
    const result = validateContact(values);
    return result.ok ? {} : result.errors;
  }
  const values = () => ({ name, email, message, link });

  // After an edit, the fields already marked invalid are re-checked live.
  function edit(field: ContactField, value: string, set: (v: string) => void) {
    set(value);
    if (errors[field]) {
      const next = check({ ...values(), [field]: value });
      setErrors((prev) => ({ ...prev, [field]: next[field] }));
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    const found = check(values());
    const first = FIELD_ORDER.find((k) => found[k]);
    if (!first) setErrors(found);
    if (first) {
      e.preventDefault();
      // Committed before the focus moves, so the field already carries aria-invalid and aria-describedby when it is announced.
      flushSync(() => setErrors(found));
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }

  function writeAnother() {
    setDismissed(state);
    setMessage('');
    setErrors({});
    setRef(newRef());
  }

  const count = message.length;
  const retryMinutes = state.status === 'rate_limited' ? Math.ceil(state.retryAfterSec / 60) : 0;
  const notice =
    state.status === 'rate_limited'
      ? CONTACT.rateLimited[locale]
          .replace('{minutes}', String(retryMinutes))
          .replace('{email}', SITE.email)
      : state.status === 'failed'
        ? CONTACT.failed[locale].replace('{email}', SITE.email)
        : hydrated
          ? f.hint[locale]
          : '';

  const fieldError = (field: ContactField) => {
    const code = errors[field];
    return code ? (
      <small id={`cf-${field}-e`} className="mono text-pencil-ink text-[12px]/[1.4]">
        {errorText(code, locale)}
      </small>
    ) : null;
  };
  const describedBy = (field: ContactField, extra?: string) =>
    [errors[field] ? `cf-${field}-e` : null, extra].filter(Boolean).join(' ') || undefined;

  return (
    <form
      ref={formRef}
      id={FORM_ID}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      data-contact-status={state.status}
      className="border-ink bg-sheet shadow-sheet relative grid gap-0 border-[1.5px]"
    >
      <div inert={stamped}>
        <header className="border-ink mono flex flex-wrap gap-x-[18px] gap-y-2 border-b px-4 py-2.5 text-[11px]/none tracking-[.05em] tabular-nums">
          <b className="mr-auto font-semibold uppercase">{f.transmittal[locale]}</b>
          <span>{ref || REF_PLACEHOLDER}</span>
          <span>{date || DATE_PLACEHOLDER}</span>
        </header>

        <div className="grid gap-[18px] px-4 pt-[18px] pb-1.5">
          <div className="grid gap-1.5">
            <label htmlFor="cf-name" className={LABEL}>
              {f.name[locale]} <i className="text-pencil-ink not-italic">*</i>
            </label>
            <input
              ref={nameRef}
              id="cf-name"
              aria-required="true"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => edit('name', e.target.value, setName)}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describedBy('name')}
              className={FIELD}
            />
            {fieldError('name')}
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="cf-mail" className={LABEL}>
              {f.email[locale]} <i className="text-pencil-ink not-italic">*</i>
            </label>
            <input
              id="cf-mail"
              aria-required="true"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => edit('email', e.target.value, setEmail)}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy('email')}
              className={FIELD}
            />
            {fieldError('email')}
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="cf-msg" className={LABEL}>
              {f.message[locale]} <i className="text-pencil-ink not-italic">*</i>
            </label>
            <textarea
              ref={messageRef}
              id="cf-msg"
              aria-required="true"
              name="message"
              rows={5}
              maxLength={LIMITS.messageMax}
              value={message}
              onChange={(e) => edit('message', e.target.value, setMessage)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  if (!pending) formRef.current?.requestSubmit();
                }
              }}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={describedBy('message', 'cf-len')}
              className={`${FIELD} resize-y`}
            />
            <div className={styles.len} aria-hidden="true">
              <i
                style={
                  {
                    '--w': `${Math.min((count / LIMITS.messageMax) * 100, 100)}%`,
                  } as React.CSSProperties
                }
              />
            </div>
            <small id="cf-len" className="mono text-ink-2 text-right text-[11px]/none tabular-nums">
              {f.counter[locale]
                .replace('{count}', String(count))
                .replace('{max}', String(LIMITS.messageMax))}
            </small>
            {fieldError('message')}
          </div>
          <div className="grid gap-1.5">
            <label htmlFor="cf-link" className={LABEL}>
              {f.link[locale]}{' '}
              <span className="font-normal tracking-normal normal-case">{f.linkHint[locale]}</span>
            </label>
            <input
              id="cf-link"
              name="link"
              type="url"
              inputMode="url"
              placeholder="https://"
              value={link}
              onChange={(e) => edit('link', e.target.value, setLink)}
              aria-invalid={errors.link ? true : undefined}
              aria-describedby={describedBy('link')}
              className={FIELD}
            />
            {fieldError('link')}
          </div>
          <div aria-hidden="true" className="absolute left-[-9999px] size-px overflow-hidden">
            <label htmlFor="cf-hp">{f.honeypot[locale]}</label>
            <input id="cf-hp" name="company_website" tabIndex={-1} autoComplete="off" />
          </div>
          <input type="hidden" name="topic" value={topic ?? ''} />
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="ref" value={ref} />
        </div>

        <dl className="border-ink mono m-0 mt-3.5 grid grid-cols-4 border-y text-[12px]/[1.3] max-[1000px]:grid-cols-2">
          <Summary label={CONTACT.summary.from[locale]} className="max-[1000px]:border-b">
            {name.trim() || EMPTY}
          </Summary>
          <Summary
            label={CONTACT.summary.topic[locale]}
            className="max-[1000px]:border-r-0 max-[1000px]:border-b"
          >
            {topic ? CONTACT.topics[topic].title[locale] : CONTACT.summary.notChosen[locale]}
          </Summary>
          <Summary label={CONTACT.summary.length[locale]}>
            {count} {plural(locale, count, CONTACT.summary.chars[locale])}
          </Summary>
          <Summary label={CONTACT.summary.replyIn[locale]} last>
            {locale.toUpperCase()}
          </Summary>
        </dl>

        <div className="flex flex-wrap items-center gap-3.5 px-4 pt-3.5 pb-4">
          <button
            type="submit"
            disabled={pending}
            className={`bg-ink text-ground hover:bg-pencil-ink hover:text-on-pencil mono cursor-pointer border-0 px-3.5 py-[11px] text-[11px]/none font-semibold tracking-[.07em] uppercase transition-colors duration-200 disabled:cursor-progress disabled:opacity-70`}
          >
            {pending ? f.sending[locale] : f.submit[locale]}
          </button>
          <noscript>
            <p className="mono text-ink-2 m-0 text-[12px]/[1.4]">
              {CONTACT.noscript[locale].replace('{email}', SITE.email)}
            </p>
          </noscript>
          <output
            htmlFor="cf-name cf-mail cf-msg"
            className="mono text-ink-2 min-w-0 flex-[1_1_200px] text-[12px]/[1.4]"
          >
            {notice}
          </output>
        </div>
      </div>

      {stamped ? (
        <div className={styles.stamp}>
          <svg viewBox="0 0 200 80" aria-hidden="true">
            <rect x="3" y="3" width="194" height="74" rx="6" />
            <rect x="9" y="9" width="182" height="62" rx="3" />
          </svg>
          <b id="cf-stamp-title">{CONTACT.stamp.received[locale]}</b>
          <span id="cf-stamp-ref">{state.status === 'sent' ? state.ref : null}</span>
          <button
            ref={againRef}
            aria-describedby="cf-stamp-title cf-stamp-ref"
            type="button"
            onClick={writeAnother}
            className="text-ink mono cursor-pointer border-0 bg-transparent px-3.5 py-[11px] text-[11px]/none font-semibold tracking-[.07em] uppercase shadow-[inset_0_0_0_1px_var(--hair)] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1px_var(--ink)]"
          >
            {CONTACT.stamp.again[locale]}
          </button>
        </div>
      ) : null}
    </form>
  );
}

function Summary({
  label,
  last,
  className = '',
  children,
}: {
  label: string;
  last?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`border-hair min-w-0 px-2.5 py-2 [overflow-wrap:anywhere] ${last ? '' : 'border-r'} ${className}`}
    >
      <dt className="lab text-ink-2 mb-[5px] leading-none!">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}
