import { describe, expect, it, vi } from 'vitest';
import type { Img, Sheet } from './types';
import {
  GENERIC_TECH_TERMS,
  containsSelfOffer,
  containsTechTerm,
  validateContent,
  validateMeta,
  validatePageStrings,
  validateSheet,
} from './validate';

const l = (en: string, cs = en + ' cs', ru = en + ' ru') => ({ en, cs, ru });

const img = (src: Img['src'], width: number, height: number, alt: string): Img => ({
  src,
  width,
  height,
  alt: l(alt),
});

const description =
  'A plain description of the sheet that is long enough to sit inside the allowed range for search result snippets in every locale.';

function fixture(): Sheet {
  return {
    no: 'A-01.1',
    slug: 'be-fit-prg',
    tpl: 'site',
    title: l('Sheet'),
    kind: l('Website'),
    context: l('Context'),
    role: l('Role'),
    registerStack: 'Next.js, TypeScript',
    stack: ['Next.js', 'TypeScript'],
    live: { href: 'https://example.com', label: 'example.com' },
    status: { kind: 'production' },
    period: { from: '2024-01', to: null },
    hero: img('/work/pujdu.webp', 1200, 849, 'Hero view'),
    lede: l('Lede'),
    features: {
      en: ['One', 'Two', 'Three'],
      cs: ['Jedna', 'Dva', 'Tři'],
      ru: ['Раз', 'Два', 'Три'],
    },
    technicalNote: null,
    notes: { en: ['Note'], cs: ['Poznámka'], ru: ['Заметка'] },
    layout: {
      kind: 'elevations',
      desktop: img('/work/befit-desk.webp', 1200, 750, 'Desktop view'),
      phone: img('/work/befit-mob.webp', 390, 844, 'Phone view'),
      detail: [10, 20],
    },
    entity: { type: 'WebSite', creator: 'person' },
    meta: { title: l('Title'), description: l(description), ogAlt: l('Card') },
    updatedAt: '2026-12-04',
  };
}

const rules = (sheet: Sheet, index = 0) => validateSheet(sheet, index).map((i) => i.rule);

describe('validateSheet', () => {
  it('accepts a complete sheet', () => {
    expect(validateSheet(fixture(), 0)).toEqual([]);
  });

  it('flags a sheet whose number does not follow its position', () => {
    expect(rules(fixture(), 1)).toContain('number');
  });

  it('flags a locale with a different feature count', () => {
    const sheet = fixture();
    const broken = {
      ...sheet,
      features: { ...sheet.features, ru: ['Раз', 'Два', 'Три', 'Четыре'] },
    };
    const issues = validateSheet(broken, 0);
    expect(issues).toContainEqual(expect.objectContaining({ rule: 'parity', locale: 'ru' }));
  });

  it('flags a feature count outside 3 to 6', () => {
    const sheet = fixture();
    const two = { en: ['a', 'b'], cs: ['a', 'b'], ru: ['a', 'b'] };
    expect(rules({ ...sheet, features: two })).toContain('parity');
  });

  it('flags a description outside 110 to 165 characters', () => {
    const sheet = fixture();
    const meta = { ...sheet.meta, description: { ...sheet.meta.description, cs: 'Too short' } };
    expect(validateSheet({ ...sheet, meta }, 0)).toContainEqual(
      expect.objectContaining({ rule: 'meta-length', locale: 'cs' })
    );
  });

  it('flags an em dash in en and cs but allows it in ru', () => {
    const sheet = fixture();
    const ru = { ...sheet, lede: { ...sheet.lede, ru: 'Слово — слово' } };
    expect(rules(ru)).toEqual([]);
    const en = { ...sheet, lede: { ...sheet.lede, en: 'Word — word' } };
    expect(rules(en)).toContain('dash');
  });

  it('flags a technology name on a sheet without a stack', () => {
    const sheet = fixture();
    const noStack: Sheet = {
      ...sheet,
      stack: null,
      registerStack: l('Web, data'),
      features: { ...sheet.features, en: ['Built with React', 'Two', 'Three'] },
    };
    expect(rules(noStack)).toContain('tech-name');
  });

  it('requires function words in the register of a sheet without a stack', () => {
    expect(rules({ ...fixture(), stack: null })).toContain('tech-name');
  });

  it('flags self-offer wording in any locale', () => {
    const sheet = fixture();
    const offer = { ...sheet, lede: { ...sheet.lede, ru: 'Я фриланс' } };
    expect(rules(offer)).toContain('self-offer');
  });

  it('flags an image whose declared size differs from the file', () => {
    const sheet = fixture();
    const wrong = { ...sheet, hero: { ...sheet.hero, width: 1201 } };
    expect(rules(wrong)).toContain('image');
  });

  it('flags an image file that does not exist', () => {
    const sheet = fixture();
    const missing = { ...sheet, hero: { ...sheet.hero, src: '/work/nope.webp' as const } };
    expect(rules(missing)).toContain('image');
  });

  it('flags two images of one sheet with the same alt text', () => {
    const sheet = fixture();
    const same = { ...sheet, hero: { ...sheet.hero, alt: l('Desktop view') } };
    expect(rules(same)).toContain('image');
  });

  it('flags a live link on a superseded sheet', () => {
    const sheet = fixture();
    const superseded: Sheet = {
      ...sheet,
      status: { kind: 'superseded', since: '2025-01', note: l('Replaced') },
    };
    expect(rules(superseded)).toContain('superseded');
  });

  it('flags an assembly with too few parts or coordinates out of range', () => {
    const sheet = fixture();
    const part = { x: 10, y: 10, dx: 5, dy: 5, name: l('Part'), does: l('Does') };
    const image = img('/work/befit-desk.webp', 1200, 750, 'Assembly view');
    const few: Sheet = { ...sheet, layout: { kind: 'assembly', image, parts: [part, part] } };
    expect(rules(few)).toContain('parts');
    const out: Sheet = {
      ...sheet,
      layout: { kind: 'assembly', image, parts: [part, part, { ...part, x: 101 }] },
    };
    expect(rules(out)).toContain('parts');
    const negative = { ...part, x: 49, y: 93, dx: -14, dy: -4 };
    const signed: Sheet = {
      ...sheet,
      layout: { kind: 'assembly', image, parts: [part, part, negative] },
    };
    expect(rules(signed)).toEqual([]);
    const outside = { ...part, x: 5, y: 50, dx: -14, dy: 0 };
    const lost: Sheet = {
      ...sheet,
      layout: { kind: 'assembly', image, parts: [part, part, outside] },
    };
    expect(rules(lost)).toContain('parts');
    const ok: Sheet = { ...sheet, layout: { kind: 'assembly', image, parts: [part, part, part] } };
    expect(rules(ok)).toEqual([]);
  });

  it('flags elevation detail coordinates outside 0 to 100', () => {
    const sheet = fixture();
    if (sheet.layout.kind !== 'elevations') throw new Error('fixture layout');
    const off: Sheet = { ...sheet, layout: { ...sheet.layout, detail: [10, 101] } };
    expect(rules(off)).toContain('detail');
  });
});

describe('tech term matching', () => {
  const noStack = (text: string): Sheet => {
    const sheet = fixture();
    return {
      ...sheet,
      stack: null,
      registerStack: l('Web, data'),
      lede: { ...sheet.lede, en: text },
    };
  };

  it('does not trip on the English word "go"', () => {
    expect(rules(noStack("Let's go"))).toEqual([]);
    expect(rules(noStack('Where to go next'))).toEqual([]);
  });

  it('flags "Go" written as a language name, also at the start of the text', () => {
    expect(rules(noStack('Written in Go'))).toContain('tech-name');
    expect(rules(noStack('Go services handle telemetry'))).toContain('tech-name');
  });

  it('matches Node, React and WebSockets as technology names', () => {
    expect(rules(noStack('via WebSockets'))).toContain('tech-name');
    expect(rules(noStack('Runs on Node'))).toContain('tech-name');
    expect(rules(noStack('built on React'))).toContain('tech-name');
  });

  it('keeps common English words out of the rule', () => {
    for (const text of ['the page reacts to scroll', 'lymph nodes', 'printer nodes', 'each node']) {
      expect(rules(noStack(text))).toEqual([]);
    }
  });

  it('matches whole words only', () => {
    expect(rules(noStack('Reactive layouts'))).toEqual([]);
    expect(rules(noStack('Built with docker'))).toContain('tech-name');
  });

  it('matches inflected technology names in cs and ru only', () => {
    expect(containsTechTerm('v Pythonu', 'cs')).toBe(true);
    expect(containsTechTerm('v Reactu', 'cs')).toBe(true);
    expect(containsTechTerm('v Pythonu', 'en')).toBe(false);
    expect(containsTechTerm('v Pythonu')).toBe(false);
    expect(containsTechTerm('React', 'en')).toBe(true);
    expect(containsTechTerm('the page reacts', 'en')).toBe(false);
    expect(containsTechTerm('v reactu', 'cs')).toBe(false);
    expect(containsTechTerm('Karel Gott a golf', 'cs')).toBe(false);
    expect(containsTechTerm('v Go', 'cs')).toBe(true);
  });

  it('holds at least 40 generic terms', () => {
    expect(GENERIC_TECH_TERMS.length).toBeGreaterThanOrEqual(40);
  });
});

describe('word rules', () => {
  it('matches self-offer inflections and non-breaking spaces', () => {
    expect(containsSelfOffer('Я фрилансер')).toBe(true);
    expect(containsSelfOffer('на фрилансе')).toBe(true);
    expect(containsSelfOffer('A freelancer')).toBe(true);
    expect(containsSelfOffer('ищу\u00a0работу')).toBe(true);
    expect(containsSelfOffer('Open to workshops')).toBe(false);
  });

  it('flags a dash in a string without a locale', () => {
    const sheet = fixture();
    const dashed = { ...sheet, live: { href: 'https://example.com', label: 'a \u2014 b' } };
    expect(rules(dashed)).toContain('dash');
  });
});

describe('validatePageStrings', () => {
  it('still checks the strings of from/to label objects', () => {
    const label = { from: l('Pricing'), to: l('Fine') };
    expect(validatePageStrings('PATH', label).map((i) => i.rule)).toContain('self-offer');
    expect(validatePageStrings('PATH', { from: 'pricing', slug: 'pricing' })).toEqual([]);
  });

  it('flags page-scope words in whole-word, case-insensitive form', () => {
    const issues = validatePageStrings('HOME', { a: l('Our Pricing page') });
    expect(issues.map((i) => i.rule)).toContain('self-offer');
    expect(validatePageStrings('HOME', { a: l('Preservices') })).toEqual([]);
  });
});

describe('inflected page-scope words', () => {
  const flagged = (cs: string) =>
    validatePageStrings('HOME', { a: { en: 'Text', cs, ru: 'Текст' } }).length > 0;
  const flaggedRu = (ru: string) =>
    validatePageStrings('HOME', { a: { en: 'Text', cs: 'Text', ru } }).length > 0;

  it('catches Czech and Russian inflections', () => {
    expect(flagged('Seznam služeb')).toBe(true);
    expect(flagged('Najdete v ceníku')).toBe(true);
    expect(flaggedRu('Список услуг')).toBe(true);
    expect(flaggedRu('Прайс: цены')).toBe(true);
  });

  it('keeps unrelated words that share letters with a stem', () => {
    expect(flaggedRu('Центр города')).toBe(false);
    expect(flagged('Cena za tisk')).toBe(false);
    expect(flagged('Služba a služební cesta')).toBe(false);
  });
});

describe('validateMeta', () => {
  it('flags a page title over 60 characters and a short description', () => {
    const meta = { title: l('T'.repeat(61), 'Titul', 'Заголовок'), description: l(description) };
    meta.description = { ...meta.description, ru: 'Коротко' };
    expect(validateMeta('HOME.meta', meta)).toEqual([
      { where: 'HOME.meta.title', locale: 'en', rule: 'meta-length' },
      { where: 'HOME.meta.description', locale: 'ru', rule: 'meta-length' },
    ]);
  });
});

describe('validateContent', () => {
  it('finds no issue in the registered content', () => {
    expect(validateContent()).toEqual([]);
  });

  it('validates each registered sheet by its position', async () => {
    vi.resetModules();
    vi.doMock('./sheets', async (importOriginal) => {
      const actual = await importOriginal<typeof import('./sheets')>();
      const [first, second, ...rest] = actual.SHEETS;
      return { ...actual, SHEETS: [second, first, ...rest] };
    });
    try {
      const { validateContent: validateSwapped } = await import('./validate');
      expect(validateSwapped().map((i) => i.rule)).toContain('number');
    } finally {
      vi.doUnmock('./sheets');
    }
  });
});
