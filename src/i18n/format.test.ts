import { describe, expect, it } from 'vitest';
import { formatMonths, plural } from './format';

describe('plural', () => {
  const ru = { one: 'символ', few: 'символа', many: 'символов', other: 'символа' };
  const cs = { one: 'znak', few: 'znaky', other: 'znaků' };

  it('picks the Russian form', () => {
    expect([1, 2, 5, 21].map((n) => plural('ru', n, ru))).toEqual([
      'символ',
      'символа',
      'символов',
      'символ',
    ]);
  });

  it('picks the Czech form', () => {
    expect([1, 2, 5].map((n) => plural('cs', n, cs))).toEqual(['znak', 'znaky', 'znaků']);
  });

  it('picks the English form', () => {
    expect(plural('en', 1, { one: 'char', other: 'chars' })).toBe('char');
    expect(plural('en', 2, { one: 'char', other: 'chars' })).toBe('chars');
  });

  it('falls back to other when a category has no form', () => {
    expect(plural('cs', 1.5, { one: 'znak', other: 'znaků' })).toBe('znaků');
  });
});

describe('formatMonths', () => {
  it('uses the locale abbreviation', () => {
    expect(formatMonths('en', 13)).toBe('13 mo');
    expect(formatMonths('cs', 13)).toBe('13 měs.');
    expect(formatMonths('ru', 13)).toBe('13 мес.');
  });
});
