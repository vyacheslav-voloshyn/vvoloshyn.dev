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

const CELL = 'border-hair min-w-0 px-[11px] py-[9px] [overflow-wrap:anywhere]';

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
      <dt className="lab text-ink-2 mb-[5px] leading-none">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

export function ContactTitleBlock({ locale }: { locale: Locale }) {
  const t = CONTACT.titleBlock;
  return (
    <dl className="border-ink bg-sheet mono m-0 grid grid-cols-2 border-[1.5px] text-[12px]/[1.35] max-[760px]:grid-cols-1">
      <Cell label={t.drawnBy[locale]} className="group border-r border-b max-[760px]:border-r-0">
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
      <Cell label={t.profiles[locale]} className="border-b">
        <ul className="m-0 list-none p-0">
          <li>
            <a href={SITE.github} target="_blank" rel="noopener">
              GitHub
            </a>
          </li>
          <li>
            <a href={SITE.linkedin} target="_blank" rel="noopener">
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
