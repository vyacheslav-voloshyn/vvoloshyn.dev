import { SectionHead } from '@/components/shell/SectionHead';
import { CONTACT } from '@/content/contact';
import { CONTACT_FORM_ENABLED } from '@/content/site';
import type { Locale } from '@/i18n/locales';

import { ContactProvider, TopicFields, TransmittalForm } from './TransmittalForm';
import { ContactTitleBlock } from './ContactTitleBlock';

/** Home shows it as section A-03 under an H2; `/contact` makes its heading the page's H1. */
export function ContactSection({ locale, headingLevel }: { locale: Locale; headingLevel: 1 | 2 }) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className={`wrap gut pb-[clamp(64px,9vw,120px)] ${
        headingLevel === 1 ? 'pt-[clamp(40px,6vw,72px)]' : 'pt-[clamp(64px,9vw,120px)]'
      }`}
    >
      <ContactProvider>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-start gap-x-16 gap-y-8 max-[760px]:grid-cols-1">
          <div className="grid content-start gap-7">
            <div className="[&>div]:mb-0">
              <SectionHead
                id="contact-heading"
                no="A-03"
                title={CONTACT.heading[locale]}
                description={CONTACT.intro[locale]}
                level={headingLevel}
              />
            </div>
            {CONTACT_FORM_ENABLED ? <TopicFields locale={locale} /> : null}
            <ContactTitleBlock locale={locale} />
          </div>
          {CONTACT_FORM_ENABLED ? <TransmittalForm locale={locale} /> : null}
        </div>
      </ContactProvider>
    </section>
  );
}
