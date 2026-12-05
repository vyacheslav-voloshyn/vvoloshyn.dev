import { readFile } from 'node:fs/promises';
import path from 'node:path';

type FamilyName = 'Display' | 'Mono';

const SUBSETS = [
  { id: 'latin', suffix: '' },
  { id: 'latin-ext', suffix: 'LatinExt' },
  { id: 'cyrillic', suffix: 'Cyrillic' },
] as const;
type SubsetSuffix = (typeof SUBSETS)[number]['suffix'];

export type OgFont = {
  name: `${FamilyName}${SubsetSuffix}`;
  data: Buffer;
  weight: 400 | 900;
  style: 'normal';
};

/** Literal paths, so the build traces these six files and not the whole font packages. */
const FILES: readonly {
  name: OgFont['name'];
  weight: OgFont['weight'];
  read: () => Promise<Buffer>;
}[] = [
  {
    name: 'Display',
    weight: 900,
    read: () =>
      readFile(
        path.join(
          process.cwd(),
          'node_modules/@fontsource/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-900-normal.woff'
        )
      ),
  },
  {
    name: 'DisplayLatinExt',
    weight: 900,
    read: () =>
      readFile(
        path.join(
          process.cwd(),
          'node_modules/@fontsource/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-ext-900-normal.woff'
        )
      ),
  },
  {
    name: 'DisplayCyrillic',
    weight: 900,
    read: () =>
      readFile(
        path.join(
          process.cwd(),
          'node_modules/@fontsource/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-cyrillic-900-normal.woff'
        )
      ),
  },
  {
    name: 'Mono',
    weight: 400,
    read: () =>
      readFile(
        path.join(
          process.cwd(),
          'node_modules/@fontsource/martian-mono/files/martian-mono-latin-400-normal.woff'
        )
      ),
  },
  {
    name: 'MonoLatinExt',
    weight: 400,
    read: () =>
      readFile(
        path.join(
          process.cwd(),
          'node_modules/@fontsource/martian-mono/files/martian-mono-latin-ext-400-normal.woff'
        )
      ),
  },
  {
    name: 'MonoCyrillic',
    weight: 400,
    read: () =>
      readFile(
        path.join(
          process.cwd(),
          'node_modules/@fontsource/martian-mono/files/martian-mono-cyrillic-400-normal.woff'
        )
      ),
  },
];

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
  return Promise.all(
    FILES.map(async ({ name, weight, read }) => ({
      name,
      weight,
      style: 'normal' as const,
      data: await read(),
    }))
  );
}
