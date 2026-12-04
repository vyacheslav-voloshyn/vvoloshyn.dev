import type { Sheet } from '@/content/types';

export type Box = {
  kind: 'nav' | 'text' | 'btn' | 'media' | 'row';
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
};

type Tpl = Sheet['tpl'];

const box = (
  kind: Box['kind'],
  x: number,
  y: number,
  w: number,
  h: number,
  label: string
): Box => ({
  kind,
  x,
  y,
  w,
  h,
  label,
});

function rows(n: number, y0: number, step: number, x: number, w: number, label: string): Box[] {
  return Array.from({ length: n }, (_, i) => box('row', x, y0 + i * step, w, step - 2.4, label));
}

const TEMPLATES: Record<Tpl, readonly Box[]> = {
  site: [
    box('nav', 6, 5, 148, 8, 'NAV'),
    box('text', 10, 20, 62, 16, 'HEADLINE'),
    box('btn', 10, 41, 24, 7, 'CTA'),
    box('media', 84, 18, 66, 36, 'MEDIA'),
    box('text', 10, 63, 42, 29, 'SECTION'),
    box('text', 59, 63, 42, 29, 'SECTION'),
    box('text', 108, 63, 42, 29, 'SECTION'),
  ],
  app: [
    box('nav', 4, 4, 32, 92, 'SIDEBAR'),
    box('nav', 40, 4, 116, 9, 'TOOLBAR'),
    box('btn', 40, 18, 46, 7, 'FILTERS'),
    ...rows(7, 30, 9.4, 40, 116, 'ROW'),
  ],
  list: [
    box('nav', 4, 4, 152, 9, 'NAV'),
    box('btn', 4, 17, 92, 6, 'FILTERS'),
    ...rows(7, 27, 10.4, 4, 152, 'PRINTER'),
  ],
};

/** Wireframe boxes of a page template in a 160 x 100 view box. */
export function wireBoxes(tpl: Tpl): Box[] {
  return TEMPLATES[tpl].map((b) => ({ ...b }));
}

const seg = (x1: number, y1: number, x2: number, y2: number, construction: boolean) => ({
  d: `M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`,
  construction,
});

/** How far a frame line runs past the corner, as a draftsman's construction line does. */
const OVERSHOOT = 1.6;

/** Pencil segments of the sketch revision, in drawing order. */
export function sketchSegments(tpl: Tpl): { d: string; construction: boolean }[] {
  const v = OVERSHOOT;
  return TEMPLATES[tpl].flatMap(({ kind, x, y, w, h }) => {
    const out = [
      seg(x - v, y, x + w + v, y, false),
      seg(x + w, y - v, x + w, y + h + v, false),
      seg(x + w + v, y + h, x - v, y + h, false),
      seg(x, y + h + v, x, y - v, false),
    ];
    if (kind === 'media') out.push(seg(x, y, x + w, y + h, true), seg(x + w, y, x, y + h, true));
    if (kind === 'text') {
      for (let l = 0; l < 3; l++) {
        const ly = y + 5 + (l * (h - 8)) / 3;
        out.push(seg(x + 3, ly, x + w * (l === 2 ? 0.55 : 0.85), ly, true));
      }
    }
    if (kind === 'row') {
      out.push(
        seg(x + 2, y + 1.2, x + 2, y + h - 1.2, true),
        seg(x + 9, y + h / 2, x + w * 0.45, y + h / 2, true)
      );
    }
    return out;
  });
}
