import {
  Martian_Mono,
  Sofia_Sans,
  Sofia_Sans_Condensed,
  Sofia_Sans_Extra_Condensed,
} from 'next/font/google';

// next/font reads its options statically, so the subsets are repeated per face.
// Only the display and text faces are preloaded: they set the first paint.
export const display = Sofia_Sans_Extra_Condensed({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: 'variable',
  display: 'swap',
  adjustFontFallback: true,
  fallback: ['Arial Narrow', 'sans-serif'],
  variable: '--font-display',
  preload: true,
});

export const cond = Sofia_Sans_Condensed({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: 'variable',
  display: 'swap',
  adjustFontFallback: true,
  fallback: ['Arial Narrow', 'sans-serif'],
  variable: '--font-cond',
  preload: false,
});

export const text = Sofia_Sans({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: 'variable',
  display: 'swap',
  adjustFontFallback: true,
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
  variable: '--font-text',
  preload: true,
});

// Martian Mono is monospaced at 0.70 em per character. The generated fallback is
// a proportional face, so its labels wrap differently from the real ones; the
// fallback `VV Mono Fallback` (globals.css) is a 0.60 em monospace scaled to 0.70 em.
export const mono = Martian_Mono({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: 'variable',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['VV Mono Fallback', 'ui-monospace', 'SF Mono', 'Menlo', 'monospace'],
  variable: '--font-mono',
  preload: false,
});

export const FONT_VARIABLES = [display, cond, text, mono].map((f) => f.variable).join(' ');
