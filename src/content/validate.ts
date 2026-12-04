import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from 'image-size';
import { LOCALES, type L, type Locale } from '@/i18n/locales';
import { CONTACT } from './contact';
import { HOME } from './home';
import { PATH } from './path';
import { SITE } from './site';
import { SHEETS, SHEET_SLUGS } from './sheets';
import type { Img, Sheet } from './types';
import { SHELL, THEME, UI } from './ui';

export type Issue = { where: string; locale?: Locale; rule: string };

/** Tools run from the repository root, so the module reads the same under Vitest and Playwright. */
const PUBLIC_DIR = join(process.cwd(), 'public');
const EM_DASH = '—';

/**
 * Wording that offers the owner's services; forbidden in every string of every page.
 * Entries in SELF_OFFER_STEMS match as word-start prefixes so inflections are caught
 * (freelancer, фрилансер, на фрилансе); the rest match as whole phrases.
 */
export const SELF_OFFER = [
  'hire me',
  'open to work',
  'freelanc',
  'available for hire',
  'available for work',
  'na volné noze',
  'volné kapacity',
  'nabízím',
  'фриланс',
  'ищу работу',
  'открыт к предложениям',
] as const;

/**
 * Extra words for page-scope strings (HOME, CONTACT, UI, SITE and their metadata).
 * Sheet strings are exempt: one sheet's kind is "Services". The Czech and Russian entries
 * are whole inflected forms, not stems, so "služba", "služební" and "центр" pass.
 */
export const PAGE_SCOPE_WORDS = [
  'services',
  'pricing',
  'služby',
  'služeb',
  'službami',
  'službám',
  'službách',
  'ceník',
  'ceníku',
  'ceníky',
  'ceníků',
  'ceníkem',
  'cenících',
  'ceníkům',
  'услуги',
  'услуг',
  'услугами',
  'услугам',
  'услугах',
  'цены',
  'ценам',
  'ценах',
  'ценами',
  'прайс',
  'Remote, Worldwide',
  'project in mind',
] as const;

/**
 * Widely used language, framework, database, broker and cloud names, from general
 * knowledge. A sheet with `stack: null` may not mention any of them.
 */
export const GENERIC_TECH_TERMS: readonly string[] = [
  'React',
  'Vue',
  'Svelte',
  'Angular',
  'Next.js',
  'Nuxt',
  'TypeScript',
  'JavaScript',
  'Go',
  'Golang',
  'Python',
  'Java',
  'Kotlin',
  'Swift',
  'Rust',
  'PHP',
  'Ruby',
  'Rails',
  'Node',
  'Node.js',
  'Deno',
  'PostgreSQL',
  'Postgres',
  'MySQL',
  'MariaDB',
  'SQLite',
  'MongoDB',
  'Redis',
  'Kafka',
  'RabbitMQ',
  'MQTT',
  'Docker',
  'Kubernetes',
  'Nginx',
  'AWS',
  'GCP',
  'Azure',
  'Vercel',
  'Firebase',
  'Supabase',
  'GraphQL',
  'gRPC',
  'Tailwind',
  'Vite',
  'Webpack',
  'Django',
  'Flask',
  'FastAPI',
  'Express',
  'Laravel',
  'Spring',
  'Prometheus',
  'Grafana',
  'Terraform',
  'Elasticsearch',
  'WebSocket',
  'Celery',
  'Jenkins',
];

/** Terms that are not English words, so a trailing plural "s" is still the technology. */
const PLURAL_TERMS = new Set(['WebSocket']);

/**
 * Terms that are also ordinary English words. They match only in their capitalised
 * spelling, everywhere including the start of a string, so "let's go" passes while
 * "Written in Go" and "Go services handle telemetry" fail ("lymph nodes" and "the page
 * reacts" pass). They take no plural. Every other term matches case-insensitively.
 */
const AMBIGUOUS_TERMS = new Set([
  'Go',
  'Swift',
  'Express',
  'Spring',
  'Rails',
  'Ruby',
  'Node',
  'React',
]);

const WORD_START = '(?<![\\p{L}\\p{N}])';
const WORD_END = '(?![\\p{L}\\p{N}])';
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Spaces inside a phrase match any whitespace run, non-breaking spaces included. */
function phrase(
  term: string,
  flags: string,
  { prefix = false, plural = false, suffix = '' } = {}
): RegExp {
  const body = escapeRegExp(term).replace(/ +/g, '\\s+');
  return new RegExp(
    `${WORD_START}${body}${plural ? 's?' : ''}${suffix}${prefix ? '' : WORD_END}`,
    flags
  );
}

/** Endings a technology name takes in cs ("v Reactu", "s Reactem") and ru (up to three letters). */
const INFLECTION = {
  cs: '(?:u|a|y|em|ovi|e|ech|ů|ům|ou|i)?',
  ru: '[а-яё]{0,3}',
};

/** "Go" takes no ending: Czech writes "v Go", and "Golang" covers "v Golangu". */
const NO_INFLECTION = new Set(['Go']);

const techMatchersFor = (suffix?: string) =>
  GENERIC_TECH_TERMS.map((term) => {
    const ending = NO_INFLECTION.has(term) ? '' : suffix;
    return AMBIGUOUS_TERMS.has(term)
      ? phrase(term, 'u', { suffix: ending })
      : phrase(term, 'iu', { plural: PLURAL_TERMS.has(term), suffix: ending });
  });
const TECH_MATCHERS = {
  plain: techMatchersFor(),
  cs: techMatchersFor(INFLECTION.cs),
  ru: techMatchersFor(INFLECTION.ru),
};
/** SELF_OFFER entries that match as word-start prefixes. */
const SELF_OFFER_STEMS = new Set(['freelanc', 'фриланс']);
const SELF_OFFER_MATCHERS = SELF_OFFER.map((p) =>
  phrase(p, 'iu', { prefix: SELF_OFFER_STEMS.has(p) })
);
const PAGE_SCOPE_MATCHERS = PAGE_SCOPE_WORDS.map((p) => phrase(p, 'iu'));

export const containsSelfOffer = (text: string): boolean =>
  SELF_OFFER_MATCHERS.some((re) => re.test(text));
export const containsTechTerm = (text: string, locale?: Locale): boolean =>
  TECH_MATCHERS[locale === 'cs' || locale === 'ru' ? locale : 'plain'].some((re) => re.test(text));

type Text = { where: string; locale?: Locale; text: string };

const isLocaleMap = (value: object): value is Record<Locale, unknown> =>
  LOCALES.every((locale) => locale in value) && Object.keys(value).length === LOCALES.length;

/** Keys whose plain-string values are paths, URLs or identifiers rather than copy. */
const NON_COPY_KEYS = new Set([
  'src',
  'href',
  'url',
  'slug',
  'no',
  'updatedAt',
  'since',
  'from',
  'to',
]);

/** Every string under `value`, with the locale of the nearest enclosing `L`. */
function collectTexts(value: unknown, where: string, locale?: Locale, out: Text[] = []): Text[] {
  if (typeof value === 'string') {
    out.push({ where, locale, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => collectTexts(item, `${where}[${i}]`, locale, out));
  } else if (value && typeof value === 'object') {
    if (isLocaleMap(value)) {
      for (const loc of LOCALES) collectTexts(value[loc], `${where}.${loc}`, loc, out);
    } else {
      for (const [key, child] of Object.entries(value)) {
        if (!(NON_COPY_KEYS.has(key) && typeof child === 'string'))
          collectTexts(child, `${where}.${key}`, locale, out);
      }
    }
  }
  return out;
}

function textIssues(texts: Text[], extraWords: RegExp[] = []): Issue[] {
  const issues: Issue[] = [];
  for (const { where, locale, text } of texts) {
    const at = locale ? { where, locale } : { where };
    if (locale !== 'ru' && text.includes(EM_DASH)) {
      issues.push({ ...at, rule: 'dash' });
    }
    if (containsSelfOffer(text) || extraWords.some((re) => re.test(text))) {
      issues.push({ ...at, rule: 'self-offer' });
    }
  }
  return issues;
}

/** Dash and self-offer rules plus the page-scope word list, for the strings of a non-sheet module. */
export function validatePageStrings(where: string, value: unknown): Issue[] {
  return textIssues(collectTexts(value, where), PAGE_SCOPE_MATCHERS);
}

function imagesOf(sheet: Sheet): { where: string; img: Img }[] {
  const images = [{ where: 'hero', img: sheet.hero }];
  const { layout } = sheet;
  if (layout.kind === 'elevations') {
    images.push({ where: 'layout.desktop', img: layout.desktop });
    images.push({ where: 'layout.phone', img: layout.phone });
  } else if (layout.kind === 'assembly') {
    images.push({ where: 'layout.image', img: layout.image });
  }
  return images;
}

function imageIssues(sheet: Sheet, at: string): Issue[] {
  const issues: Issue[] = [];
  const images = imagesOf(sheet);
  for (const { where, img } of images) {
    try {
      const size = imageSize(readFileSync(`${PUBLIC_DIR}${img.src}`));
      if (size.width !== img.width || size.height !== img.height) {
        issues.push({ where: `${at}.${where}`, rule: 'image' });
      }
    } catch {
      issues.push({ where: `${at}.${where}`, rule: 'image' });
    }
  }
  for (const locale of LOCALES) {
    const alts = images.map(({ img }) => img.alt[locale].trim());
    if (alts.some((alt) => alt === '') || new Set(alts).size !== alts.length) {
      issues.push({ where: `${at}.alt`, locale, rule: 'image' });
    }
  }
  return issues;
}

function parityIssues(sheet: Sheet, at: string): Issue[] {
  const issues: Issue[] = [];
  const { features } = sheet;
  const counts = LOCALES.map((locale) => features[locale].length);
  if (counts.some((n) => n < 3 || n > 6)) issues.push({ where: `${at}.features`, rule: 'parity' });
  const lists: [string, L<readonly string[]> | null][] = [
    ['features', features],
    ['technicalNote', sheet.technicalNote],
    ['notes', sheet.notes],
  ];
  for (const [name, list] of lists) {
    if (!list) continue;
    for (const locale of LOCALES) {
      if (list[locale].length !== list.en.length) {
        issues.push({ where: `${at}.${name}`, locale, rule: 'parity' });
      }
    }
  }
  return issues;
}

function stackIssues(sheet: Sheet, at: string, texts: Text[]): Issue[] {
  if (sheet.stack !== null) return [];
  const issues: Issue[] = [];
  const isL = (v: string | L): v is L => typeof v !== 'string';
  if (!isL(sheet.registerStack)) issues.push({ where: `${at}.registerStack`, rule: 'tech-name' });
  if (sheet.layout.kind === 'exploded') {
    for (const [key, layer] of Object.entries(sheet.layout.layers)) {
      if (!isL(layer.parts))
        issues.push({ where: `${at}.layout.layers.${key}.parts`, rule: 'tech-name' });
    }
  }
  for (const { where, locale, text } of texts) {
    if (containsTechTerm(text, locale)) {
      issues.push(locale ? { where, locale, rule: 'tech-name' } : { where, rule: 'tech-name' });
    }
  }
  return issues;
}

/** Description 110 to 165 characters and title at most 60, per locale. */
export function validateMeta(where: string, meta: { title: L; description: L }): Issue[] {
  const issues: Issue[] = [];
  for (const locale of LOCALES) {
    const { title, description } = meta;
    if (description[locale].length < 110 || description[locale].length > 165) {
      issues.push({ where: `${where}.description`, locale, rule: 'meta-length' });
    }
    if (title[locale].length > 60) {
      issues.push({ where: `${where}.title`, locale, rule: 'meta-length' });
    }
  }
  return issues;
}

const inPercent = (n: number) => n >= 0 && n <= 100;

export function validateSheet(sheet: Sheet, index: number): Issue[] {
  const at = sheet.slug;
  const issues: Issue[] = [];
  if (sheet.no !== `A-01.${index + 1}` || sheet.slug !== SHEET_SLUGS[index]) {
    issues.push({ where: at, rule: 'number' });
  }
  issues.push(...parityIssues(sheet, at));
  issues.push(...validateMeta(`${at}.meta`, sheet.meta));
  const texts = collectTexts(sheet, at);
  issues.push(...textIssues(texts));
  issues.push(...stackIssues(sheet, at, texts));
  if (sheet.status.kind === 'superseded' && sheet.live !== null) {
    issues.push({ where: `${at}.live`, rule: 'superseded' });
  }
  issues.push(...imageIssues(sheet, at));
  if (sheet.layout.kind === 'assembly') {
    const { parts } = sheet.layout;
    // dx and dy are signed offsets of the balloon from the anchor point.
    const inRange = parts.every((p) => [p.x, p.y, p.x + p.dx, p.y + p.dy].every(inPercent));
    if (parts.length < 3 || parts.length > 7 || !inRange) {
      issues.push({ where: `${at}.layout.parts`, rule: 'parts' });
    }
  }
  if (sheet.layout.kind === 'elevations' && !sheet.layout.detail.every(inPercent)) {
    issues.push({ where: `${at}.layout.detail`, rule: 'detail' });
  }
  return issues;
}

/** The Path is page copy, and its Prusa entry names no technology. */
function validatePath(): Issue[] {
  const issues = validatePageStrings('PATH', PATH);
  PATH.forEach((entry, i) => {
    if (entry.id !== 'prusa') return;
    for (const { where, locale, text } of collectTexts(entry, `PATH[${i}]`)) {
      if (containsTechTerm(text, locale)) {
        issues.push(locale ? { where, locale, rule: 'tech-name' } : { where, rule: 'tech-name' });
      }
    }
  });
  return issues;
}

/** Every sheet by position, the Path, the page-scope modules and their metadata. */
export function validateContent(): Issue[] {
  return [
    ...SHEETS.flatMap((sheet, i) => validateSheet(sheet, i)),
    ...validatePath(),
    ...validatePageStrings('SITE', SITE),
    ...validatePageStrings('UI', { THEME, SHELL, UI }),
    ...validatePageStrings('HOME', HOME),
    ...validatePageStrings('CONTACT', CONTACT),
    ...validateMeta('HOME.meta', HOME.meta),
    ...validateMeta('CONTACT.meta', CONTACT.meta),
  ];
}
