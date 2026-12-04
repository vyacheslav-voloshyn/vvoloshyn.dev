import { describe, expect, it } from 'vitest';

import { isLocale, localePath, switchLocalePath } from './locales';

describe('localePath', () => {
  it('leaves English unprefixed', () => {
    expect(localePath('en')).toBe('/');
    expect(localePath('en', '/work/pujdu')).toBe('/work/pujdu');
  });

  it('prefixes cs and ru', () => {
    expect(localePath('cs')).toBe('/cs');
    expect(localePath('ru', '/contact')).toBe('/ru/contact');
  });
});

describe('switchLocalePath', () => {
  it('moves a path between locales', () => {
    expect(switchLocalePath('/work/pujdu', 'cs')).toBe('/cs/work/pujdu');
    expect(switchLocalePath('/cs/contact', 'en')).toBe('/contact');
    expect(switchLocalePath('/en/work/pujdu', 'ru')).toBe('/ru/work/pujdu');
    expect(switchLocalePath('/', 'ru')).toBe('/ru');
    expect(switchLocalePath('/ru', 'en')).toBe('/');
  });
});

describe('isLocale', () => {
  it('accepts only the exact lower-case codes', () => {
    expect(isLocale('cs')).toBe(true);
    expect(isLocale('uk')).toBe(false);
    expect(isLocale('EN')).toBe(false);
  });
});
