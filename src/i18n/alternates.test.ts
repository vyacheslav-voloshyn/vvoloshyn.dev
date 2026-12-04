import { describe, expect, it } from 'vitest';

import { alternatesFor } from './alternates';

describe('alternatesFor', () => {
  it('builds the canonical and the hreflang set', () => {
    expect(alternatesFor('cs', '/work/be-fit-prg')).toEqual({
      canonical: 'https://vvoloshyn.dev/cs/work/be-fit-prg',
      languages: {
        en: 'https://vvoloshyn.dev/work/be-fit-prg',
        cs: 'https://vvoloshyn.dev/cs/work/be-fit-prg',
        ru: 'https://vvoloshyn.dev/ru/work/be-fit-prg',
        'x-default': 'https://vvoloshyn.dev/work/be-fit-prg',
      },
    });
  });

  it('uses the bare origin with a slash for the English home', () => {
    expect(alternatesFor('en').canonical).toBe('https://vvoloshyn.dev/');
  });
});
