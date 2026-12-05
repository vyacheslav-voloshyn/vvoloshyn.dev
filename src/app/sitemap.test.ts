import { describe, expect, it } from 'vitest';

import { SHEETS } from '@/content/sheets';
import { CONTENT_UPDATED_AT } from '@/content/site';

import sitemap from './sitemap';

const entries = sitemap();

describe('sitemap', () => {
  it('lists home, contact and nine sheets in three locales', () => {
    expect(entries).toHaveLength(33);
  });

  it('uses absolute canonical-form URLs without /en, the process sheet or duplicates', () => {
    const urls = entries.map((e) => e.url);
    for (const url of urls) {
      expect(url.startsWith('https://vvoloshyn.dev')).toBe(true);
      expect(url).not.toMatch(/\/en(\/|$)/);
      expect(url).not.toContain('vvoloshyn-dev');
    }
    expect(new Set(urls).size).toBe(33);
    expect(urls).toContain('https://vvoloshyn.dev');
    expect(urls).toContain('https://vvoloshyn.dev/cs');
    expect(urls).toContain('https://vvoloshyn.dev/ru/work/live-sports');
  });

  it('dates home and contact from the content revision', () => {
    const pages = entries.filter((e) => !e.url.includes('/work/'));
    expect(pages).toHaveLength(6);
    for (const entry of pages) expect(entry.lastModified).toBe(CONTENT_UPDATED_AT);
  });

  it('dates each sheet from its content and adds its hero image', () => {
    for (const sheet of SHEETS) {
      const sheetEntries = entries.filter((e) => e.url.endsWith(`/work/${sheet.slug}`));
      expect(sheetEntries).toHaveLength(3);
      for (const entry of sheetEntries) {
        expect(entry.lastModified).toBe(sheet.updatedAt);
        expect(entry.images).toEqual([`https://vvoloshyn.dev${sheet.hero.src}`]);
        expect(entry.images?.[0]).toMatch(/^https:\/\/vvoloshyn\.dev\/work\//);
      }
    }
  });

  it('sets no changeFrequency or priority', () => {
    for (const entry of entries) {
      expect(entry).not.toHaveProperty('changeFrequency');
      expect(entry).not.toHaveProperty('priority');
    }
  });
});
