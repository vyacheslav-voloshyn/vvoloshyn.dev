import { describe, expect, it } from 'vitest';

import { getSheet } from '@/content/sheets';

import { contactJsonLd, homeJsonLd, serializeJsonLd, sheetJsonLd } from './jsonld';

type Node = Record<string, unknown> & { '@type': string };
const node = (graph: { '@graph': object[] }, type: string) =>
  (graph['@graph'] as Node[]).find((n) => n['@type'] === type)!;
const project = (graph: { '@graph': object[] }) =>
  (graph['@graph'] as Node[]).find((n) => String(n['@id']).endsWith('#project'))!;

describe('homeJsonLd', () => {
  it('keeps the Person identical across locales', () => {
    expect(node(homeJsonLd('cs'), 'Person')).toEqual(node(homeJsonLd('en'), 'Person'));
  });

  it('localises the ProfilePage', () => {
    expect(node(homeJsonLd('cs'), 'ProfilePage')).toMatchObject({
      url: 'https://vvoloshyn.dev/cs',
      inLanguage: 'cs',
    });
  });

  it('carries no Ukrainian spelling, service or email', () => {
    const text = JSON.stringify(homeJsonLd('ru'));
    for (const banned of ['"uk"', 'Service', 'email', 'telephone', 'Offer']) {
      expect(text).not.toContain(banned);
    }
  });
});

describe('contactJsonLd', () => {
  it('makes the Person the subject of the WebPage', () => {
    expect(node(contactJsonLd('ru'), 'WebPage')).toMatchObject({
      about: { '@id': 'https://vvoloshyn.dev/#person' },
    });
  });
});

describe('sheetJsonLd', () => {
  const graph = sheetJsonLd('cs', getSheet('be-fit-prg'));

  it('links the localised page to the English project id', () => {
    expect(node(graph, 'WebPage')).toMatchObject({
      '@id': 'https://vvoloshyn.dev/cs/work/be-fit-prg#webpage',
      about: { '@id': 'https://vvoloshyn.dev/work/be-fit-prg#project' },
    });
    const [first] = (
      node(graph, 'BreadcrumbList') as unknown as { itemListElement: { item: string }[] }
    ).itemListElement;
    expect(first?.item).toBe('https://vvoloshyn.dev/cs');
  });

  it('credits Prusa Research as creator and the Person as contributor', () => {
    const entity = project(sheetJsonLd('en', getSheet('prusa-connect')));
    expect(entity).toMatchObject({
      creator: { name: 'Prusa Research' },
      contributor: { '@id': 'https://vvoloshyn.dev/#person' },
    });
  });

  it('names the project once across locales', () => {
    expect(project(sheetJsonLd('ru', getSheet('be-fit-prg')))).toEqual(
      project(sheetJsonLd('en', getSheet('be-fit-prg')))
    );
  });

  it('credits Economia without a url and keeps the Person as contributor', () => {
    const entity = project(sheetJsonLd('en', getSheet('pujdu')));
    expect(entity.creator).toEqual({ '@type': 'Organization', name: 'Economia, a.s.' });
    expect(entity.contributor).toEqual({ '@id': 'https://vvoloshyn.dev/#person' });
  });

  it('omits url when the entity has none', () => {
    expect(project(sheetJsonLd('en', getSheet('pujdu')))).not.toHaveProperty('url');
  });
});

describe('serializeJsonLd', () => {
  it('escapes every <', () => {
    expect(serializeJsonLd({ a: '</script>' })).not.toContain('<');
  });
});
