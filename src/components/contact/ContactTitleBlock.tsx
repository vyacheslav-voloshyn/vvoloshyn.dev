import Image from 'next/image';

import { CONTACT } from '@/content/contact';
import { SITE } from '@/content/site';
import type { Locale } from '@/i18n/locales';

/**
 * The address sits between Cloudflare's opt-out comments as one static string:
 * a React link outside the markers would have its text and `href` rewritten
 * while email obfuscation is on.
 */
const ADDRESS = `<!--email_off--><a href="mailto:${SITE.email}">${SITE.email}</a><!--/email_off-->`;

const CELL = 'border-ink min-w-0 border-[.5px] px-2.5 py-[7px] [overflow-wrap:anywhere]';

function Cell({
  label,
  className = '',
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${CELL} ${className}`}>
      <dt className="text-ink-2 mb-[5px] text-[11px]/none font-normal tracking-[.06em] uppercase">
        {label}
      </dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

export function ContactTitleBlock({ locale }: { locale: Locale }) {
  const t = CONTACT.titleBlock;
  return (
    <dl className="group border-ink bg-sheet mono m-0 grid grid-cols-2 border-[1.5px] text-[11px]/[1.3] max-[760px]:grid-cols-1">
      <Cell label={t.drawnBy[locale]}>
        <span className="flex items-center gap-3">
          <span className="border-hair bg-sheet block size-[96px] shrink-0 overflow-hidden border">
            <Image
              src="/profile.jpg"
              alt=""
              width={96}
              height={96}
              className="size-full object-cover mix-blend-multiply contrast-[1.4] grayscale transition-[filter] duration-300 group-focus-within:mix-blend-normal group-focus-within:contrast-100 group-focus-within:grayscale-0 group-hover:mix-blend-normal group-hover:contrast-100 group-hover:grayscale-0 dark:mix-blend-screen"
            />
          </span>
          <span>{SITE.name[locale]}</span>
        </span>
      </Cell>
      <Cell label={t.profiles[locale]}>
        <ul className="m-0 grid list-none gap-1 p-0">
          <li>
            <a href={SITE.github} target="_blank" rel="noopener" className="inline-block py-1">
              GitHub
            </a>
          </li>
          <li>
            <a href={SITE.linkedin} target="_blank" rel="noopener" className="inline-block py-1">
              LinkedIn
            </a>
          </li>
        </ul>
      </Cell>
      <Cell label={t.replyTo[locale]} className="col-span-2 max-[760px]:col-span-1">
        <span dangerouslySetInnerHTML={{ __html: ADDRESS }} />
      </Cell>
    </dl>
  );
}
