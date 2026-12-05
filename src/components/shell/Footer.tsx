import { SITE } from '@/content/site';
import { SHELL } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

const LINK = 'inline-block py-1';

export function Footer({ locale }: { locale: Locale }) {
  return (
    <footer
      id="site-footer"
      aria-label={SHELL.footer[locale]}
      className="wrap gut mt-[clamp(64px,9vw,120px)]"
    >
      <div className="text-ink-2 border-ink mono flex flex-wrap items-center gap-x-8 gap-y-3 border-t-[1.5px] pt-7 pb-12 text-[11.5px]/[1.4]">
        <span>
          © {new Date().getFullYear()} {SITE.name[locale]}
        </span>
        <span>
          {SHELL.rev[locale]} {SITE.revision}
        </span>
        <span>{SHELL.drawn[locale]}</span>
        <a className={LINK} href={SITE.github} rel="me noopener">
          {SHELL.github[locale]}
        </a>
        <a className={LINK} href={SITE.linkedin} rel="me noopener">
          {SHELL.linkedin[locale]}
        </a>
      </div>
    </footer>
  );
}
