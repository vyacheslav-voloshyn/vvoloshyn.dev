import type { Sheet } from '../types';

export const SHEET_SLUGS = [
  'be-fit-prg',
  'pulmonology',
  'movecleanmafia',
  'prusa-connect',
  'connect-farm',
  'connect-local',
  'pujdu',
  'elections',
  'live-sports',
] as const;
export type SheetSlug = (typeof SHEET_SLUGS)[number];

const BY_SLUG = {} satisfies Partial<Record<SheetSlug, Sheet>>;

export const SHEETS: readonly Sheet[] = SHEET_SLUGS.flatMap((slug) =>
  slug in BY_SLUG ? [(BY_SLUG as Partial<Record<SheetSlug, Sheet>>)[slug] as Sheet] : []
);

export function getSheet(slug: SheetSlug): Sheet {
  const sheet = SHEETS.find((s) => s.slug === slug);
  if (!sheet) throw new Error(`No sheet registered for "${slug}"`);
  return sheet;
}
