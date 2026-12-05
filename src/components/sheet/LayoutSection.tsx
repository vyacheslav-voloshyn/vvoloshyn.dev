import type { Sheet } from '@/content/types';
import type { Locale } from '@/i18n/locales';

import { Assembly } from './Assembly';
import { Elevations } from './Elevations';
import { ExplodedView } from './ExplodedView';

/** Picks the sheet's layout component; each owns its section, including the general notes. */
export function LayoutSection({ sheet, locale }: { sheet: Sheet; locale: Locale }) {
  const { layout } = sheet;
  if (layout.kind === 'exploded')
    return <ExplodedView sheet={sheet} layout={layout} locale={locale} />;
  if (layout.kind === 'elevations')
    return <Elevations sheet={sheet} layout={layout} locale={locale} />;
  return <Assembly sheet={sheet} layout={layout} locale={locale} />;
}
