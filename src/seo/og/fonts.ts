import { readFile } from 'node:fs/promises';
import path from 'node:path';

const SUBSETS = [
  { id: 'latin', suffix: '' },
  { id: 'latin-ext', suffix: 'LatinExt' },
  { id: 'cyrillic', suffix: 'Cyrillic' },
] as const;

const FAMILIES = [
  { name: 'Display', pkg: 'sofia-sans-extra-condensed', weight: 900 },
  { name: 'Mono', pkg: 'martian-mono', weight: 400 },
] as const;

type FamilyName = (typeof FAMILIES)[number]['name'];
type SubsetSuffix = (typeof SUBSETS)[number]['suffix'];

export type OgFont = {
  name: `${FamilyName}${SubsetSuffix}`;
  data: Buffer;
  weight: 400 | 900;
  style: 'normal';
};

/** `fontFamily` chain for `family`: the renderer takes the first entry that has the glyph. */
export function ogFontFamily(family: FamilyName): string {
  return SUBSETS.map(({ suffix }) => `${family}${suffix}`).join(', ');
}

/**
 * One entry per family and subset. The renderer keeps a single font per name, so each subset
 * gets its own name and `ogFontFamily` chains them, which stands in for `unicode-range`.
 * It reads WOFF, not WOFF2.
 */
export async function loadOgFonts(): Promise<OgFont[]> {
  const root = path.join(process.cwd(), 'node_modules', '@fontsource');
  return Promise.all(
    FAMILIES.flatMap(({ name, pkg, weight }) =>
      SUBSETS.map(async ({ id, suffix }) => ({
        name: `${name}${suffix}` as const,
        weight,
        style: 'normal' as const,
        data: await readFile(path.join(root, pkg, 'files', `${pkg}-${id}-${weight}-normal.woff`)),
      }))
    )
  );
}
