import type { Sheet } from '../types';
import { beFitPrg } from './be-fit-prg';
import { connectFarm } from './connect-farm';
import { connectLocal } from './connect-local';
import { elections } from './elections';
import { liveSports } from './live-sports';
import { moveCleanMafia } from './movecleanmafia';
import { prusaConnect } from './prusa-connect';
import { pujdu } from './pujdu';
import { pulmonology } from './pulmonology';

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

const BY_SLUG = {
  'be-fit-prg': beFitPrg,
  pulmonology,
  movecleanmafia: moveCleanMafia,
  'prusa-connect': prusaConnect,
  'connect-farm': connectFarm,
  'connect-local': connectLocal,
  pujdu,
  elections,
  'live-sports': liveSports,
} satisfies Record<SheetSlug, Sheet>;

export const SHEETS: readonly Sheet[] = SHEET_SLUGS.map((slug) => BY_SLUG[slug]);

export function getSheet(slug: SheetSlug): Sheet {
  return BY_SLUG[slug];
}
