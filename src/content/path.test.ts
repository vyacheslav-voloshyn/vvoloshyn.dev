import { describe, expect, it } from 'vitest';
import { PATH, monthsBetween } from './path';

describe('monthsBetween', () => {
  it.each([
    ['2019-06', '2020-07', 13],
    ['2020-07', '2022-03', 20],
    ['2022-03', '2025-06', 39],
    ['2025-06', '2026-12', 18],
  ])('counts %s to %s as %i months', (from, to, months) => {
    expect(monthsBetween(from, to)).toBe(months);
  });
});

describe('PATH', () => {
  it('chains each entry from the end of the previous one', () => {
    for (let i = 1; i < PATH.length; i++) {
      expect(PATH[i].from).toBe(PATH[i - 1].to);
    }
  });

  it('leaves only the last entry open', () => {
    expect(PATH.map((entry) => entry.to === null)).toEqual(
      PATH.map((_, i) => i === PATH.length - 1)
    );
  });
});
