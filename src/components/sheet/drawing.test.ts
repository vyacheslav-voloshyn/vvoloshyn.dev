import { describe, expect, it } from 'vitest';

import { sketchSegments, wireBoxes } from './drawing';

const TEMPLATES = ['site', 'app', 'list'] as const;

describe('wireBoxes', () => {
  it.each([
    ['site', 7],
    ['app', 10],
    ['list', 9],
  ] as const)('%s has %i boxes', (tpl, count) => {
    expect(wireBoxes(tpl)).toHaveLength(count);
  });

  it.each(TEMPLATES)('%s boxes lie inside the 160 x 100 view box', (tpl) => {
    for (const b of wireBoxes(tpl)) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.x + b.w).toBeLessThanOrEqual(160);
      expect(b.y + b.h).toBeLessThanOrEqual(100);
    }
  });
});

describe('sketchSegments', () => {
  it.each(TEMPLATES)('%s draws four frame lines per box plus its construction lines', (tpl) => {
    const segments = sketchSegments(tpl);
    const frame = segments.filter((s) => !s.construction);
    expect(frame).toHaveLength(wireBoxes(tpl).length * 4);
    expect(segments.length).toBeGreaterThan(frame.length);
  });

  it('writes each segment as one move and one line with a decimal', () => {
    for (const s of sketchSegments('site'))
      expect(s.d).toMatch(/^M-?\d+\.\d -?\d+\.\d L-?\d+\.\d -?\d+\.\d$/);
  });

  it('overshoots the top frame line of the first box past both corners', () => {
    expect(sketchSegments('site')[0]).toEqual({ d: 'M4.4 5.0 L155.6 5.0', construction: false });
  });
});
