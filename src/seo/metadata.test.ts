import { describe, expect, it } from 'vitest';

import { alternatesFor } from '@/i18n/alternates';

import { pageMetadata } from './metadata';

describe('pageMetadata', () => {
  const metadata = pageMetadata({
    locale: 'cs',
    path: '/work/be-fit-prg',
    title: 'T',
    description: 'D',
    type: 'article',
  });

  it('carries the alternates of the page', () => {
    expect(metadata.alternates).toEqual(alternatesFor('cs', '/work/be-fit-prg'));
    expect(metadata.alternates?.canonical).toBe('https://vvoloshyn.dev/cs/work/be-fit-prg');
  });

  it('sets the Open Graph locale, the other two locales and the canonical url', () => {
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      locale: 'cs_CZ',
      alternateLocale: ['en_US', 'ru_RU'],
      url: 'https://vvoloshyn.dev/cs/work/be-fit-prg',
      siteName: 'Vyacheslav Voloshyn',
    });
    expect(metadata.openGraph).not.toHaveProperty('images');
  });

  it('uses the template title unless absolute', () => {
    expect(metadata.title).toBe('T');
    expect(
      pageMetadata({
        locale: 'ru',
        path: '/',
        title: 'H',
        description: 'D',
        type: 'website',
        absoluteTitle: true,
      }).title
    ).toEqual({ absolute: 'H' });
  });
});
