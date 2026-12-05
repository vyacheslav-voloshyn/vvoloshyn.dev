import { UI } from '@/content/ui';
import type { Sheet } from '@/content/types';
import type { Locale } from '@/i18n/locales';

const HEADING = 'lab mb-3';

/** The sheet's one-line feature statements. */
export function Features({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  return (
    <section aria-labelledby="features" className="mt-[clamp(40px,6vw,72px)]">
      <h2 id="features" className="disp mb-5 text-[clamp(2rem,4.5vw,3.2rem)]">
        {UI.features[locale]}
      </h2>
      <ul className="border-ink m-0 list-none border-t-[1.5px] p-0">
        {sheet.features[locale].map((feature) => (
          <li key={feature} className="border-hair max-w-[70ch] border-b py-3">
            {feature}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TechnicalNote({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  if (!sheet.technicalNote) return null;
  return (
    <section aria-labelledby="technical-note" className="mt-[clamp(40px,6vw,72px)]">
      <h2 id="technical-note" className={HEADING}>
        {UI.technicalNote[locale]}
      </h2>
      <div className="grid max-w-[70ch] gap-3.5">
        {sheet.technicalNote[locale].map((paragraph) => (
          <p key={paragraph} className="m-0">
            {paragraph}
          </p>
        ))}
      </div>
    </section>
  );
}

/** Numbered, because drawing notes are referenced by number. `nested` sits inside a layout section, under the section's heading. */
export function Notes({
  sheet,
  locale,
  nested = false,
}: {
  sheet: Sheet;
  locale: Locale;
  nested?: boolean;
}) {
  const Heading = nested ? 'h3' : 'h2';
  return (
    <section
      aria-labelledby="notes"
      className={`grid gap-2 ${nested ? 'mt-3.5' : 'mt-[clamp(40px,6vw,72px)]'}`}
    >
      <Heading id="notes" className="lab">
        {UI.notes[locale]}
      </Heading>
      <ol className="text-ink-2 marker:text-ink m-0 grid list-decimal gap-1.5 pl-[22px] text-[15px] marker:[font:600_11px_var(--font-mono)]">
        {sheet.notes[locale].map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ol>
    </section>
  );
}
