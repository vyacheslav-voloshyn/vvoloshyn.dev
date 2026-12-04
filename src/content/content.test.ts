import { describe, expect, it } from 'vitest';
import { SHEETS, SHEET_SLUGS } from './sheets';
import { validateContent } from './validate';

describe('content', () => {
  it('has no validation issues', () => {
    expect(validateContent()).toEqual([]);
  });

  it('registers the nine sheets in spec order', () => {
    expect(SHEETS.map((s) => s.slug)).toEqual([...SHEET_SLUGS]);
    expect(SHEETS.map((s) => s.no)).toEqual(Array.from({ length: 9 }, (_, i) => `A-01.${i + 1}`));
  });
});
