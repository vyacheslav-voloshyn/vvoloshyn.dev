import type { L } from '@/i18n/locales';
import type { SheetSlug } from './sheets';

export type Img = { src: `/work/${string}.webp`; width: number; height: number; alt: L };
export const LAYER_KEYS = ['data', 'api', 'interface', 'production'] as const;
export type LayerKey = (typeof LAYER_KEYS)[number];
/** `parts`: technology names, or function words (L) when the sheet has no stack. */
export type Layer = { parts: string | L; does: L };
/** Percentages, as the prototype's `parts` tuples. */
export type Part = { x: number; y: number; dx: number; dy: number; name: L; does: L };
export type SheetLayout =
  | { kind: 'exploded'; layers: Record<LayerKey, Layer> }
  | { kind: 'elevations'; desktop: Img; phone: Img; detail: readonly [number, number] }
  | { kind: 'assembly'; image: Img; parts: readonly Part[] };
export type Entity = {
  type: 'WebApplication' | 'WebSite' | 'CreativeWork';
  url?: string;
  creator: 'person' | 'prusa' | 'economia';
  inLanguage?: readonly string[];
  applicationCategory?: string;
};
export type Sheet = {
  no: `A-01.${number}`;
  slug: SheetSlug;
  tpl: 'site' | 'app' | 'list';
  title: L;
  kind: L;
  context: L;
  role: L;
  /** Register column; L of function words when `stack` is null. */
  registerStack: string | L;
  /** null: no technology name anywhere on the sheet. */
  stack: readonly string[] | null;
  live: { href: string; label: string } | null;
  status: { kind: 'production' } | { kind: 'superseded'; since: `${number}-${number}`; note: L };
  /** null: no verifiable source. */
  period: { from: `${number}-${number}`; to: `${number}-${number}` | null } | null;
  hero: Img;
  lede: L;
  features: L<readonly string[]>;
  technicalNote: L<readonly string[]> | null;
  notes: L<readonly string[]>;
  layout: SheetLayout;
  entity: Entity;
  meta: { title: L; description: L; ogAlt: L };
  updatedAt: `${number}-${number}-${number}`;
};
