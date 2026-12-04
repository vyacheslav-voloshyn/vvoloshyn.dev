import { Arrow } from './Arrow';
import { UI } from '@/content/ui';
import type { Sheet } from '@/content/types';
import type { Locale } from '@/i18n/locales';

const CELL = 'border-hair min-w-0 border-b px-[11px] py-[9px] [overflow-wrap:anywhere]';
/** The first three cells share a row of three columns (two below 1000 px); the rest span the row. */
const NARROW = [
  'border-r',
  'border-r max-[1000px]:border-r-0',
  'border-r-0 max-[1000px]:border-r',
] as const;
const WIDE = 'col-span-3 border-r-0 max-[1000px]:col-span-2';

function Cell({
  label,
  index,
  children,
}: {
  label: string;
  index?: 0 | 1 | 2;
  children: React.ReactNode;
}) {
  return (
    <div className={`${CELL} ${index === undefined ? WIDE : NARROW[index]}`}>
      <dt className="lab text-ink-2 mb-[5px] leading-none">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

function period({ from, to }: NonNullable<Sheet['period']>, locale: Locale): string {
  return `${from} – ${to ?? UI.now[locale]}`;
}

/** Revision chips at rest: A and B are done, C is the current one. */
function Revisions({ locale }: { locale: Locale }) {
  const chip = 'border-hair text-ink-2 -mr-px flex-1 border px-1.5 py-1';
  return (
    <span className="flex">
      <span className={`${chip} !border-ink !text-ink`}>{UI.revisions.a[locale]}</span>
      <span className={`${chip} !border-ink !text-ink`}>{UI.revisions.b[locale]}</span>
      <span
        aria-current="step"
        className={`${chip} !border-pencil-ink bg-pencil-ink !text-on-pencil`}
      >
        {UI.revisions.c[locale]}
      </span>
    </span>
  );
}

export function TitleBlock({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  const t = UI.titleBlock;
  return (
    <dl className="border-ink mono m-0 grid grid-cols-3 border-l text-[12px]/[1.35] max-[1000px]:grid-cols-2 max-[760px]:border-t max-[760px]:border-l-0">
      <Cell label={t.sheet[locale]} index={0}>
        {sheet.no}
      </Cell>
      <Cell label={t.context[locale]} index={1}>
        {sheet.context[locale]}
      </Cell>
      <Cell label={t.role[locale]} index={2}>
        {sheet.role[locale]}
      </Cell>
      {sheet.period ? <Cell label={t.period[locale]}>{period(sheet.period, locale)}</Cell> : null}
      {sheet.stack ? <Cell label={t.stack[locale]}>{sheet.stack.join(' · ')}</Cell> : null}
      <Cell label={t.live[locale]}>
        {sheet.live ? (
          <a href={sheet.live.href} target="_blank" rel="noopener">
            {sheet.live.label} <Arrow direction="up-right" />
          </a>
        ) : sheet.status.kind === 'superseded' ? (
          sheet.status.note[locale]
        ) : null}
      </Cell>
      <Cell label={t.revisions[locale]}>
        <Revisions locale={locale} />
      </Cell>
    </dl>
  );
}
