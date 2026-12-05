import { CONTACT } from '@/content/contact';
import { HOME } from '@/content/home';
import { CONTENT_UPDATED_AT, SITE } from '@/content/site';
import type { Sheet } from '@/content/types';
import { SITE_URL, localePath, type Locale } from '@/i18n/locales';

export type JsonLdGraph = { '@context': string; '@graph': object[] };

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PRUSA = { name: 'Prusa Research', url: 'https://www.prusa3d.com/' };
const ECONOMIA = { name: 'Economia, a.s.' };

const abs = (locale: Locale, path = '/') => `${SITE_URL}${localePath(locale, path)}`;
const ref = (id: string) => ({ '@id': id });
const organization = (o: { name: string; url?: string }) => ({ '@type': 'Organization', ...o });

function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE.name.en,
    inLanguage: ['en', 'cs', 'ru'],
    publisher: ref(PERSON_ID),
  };
}

function personNode() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.name.en,
    alternateName: [SITE.name.ru],
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/profile.jpg`,
    jobTitle: 'Fullstack developer',
    worksFor: organization(PRUSA),
    address: { '@type': 'PostalAddress', addressLocality: 'Prague', addressCountry: 'CZ' },
    knowsAbout: ['React', 'TypeScript', 'Next.js', 'Node.js', 'PostgreSQL', 'AWS Lambda'],
    knowsLanguage: ['en', 'cs', 'ru'],
    sameAs: [SITE.github, SITE.linkedin],
  };
}

export function homeJsonLd(locale: Locale): JsonLdGraph {
  const url = abs(locale);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      websiteNode(),
      {
        '@type': 'ProfilePage',
        '@id': `${url}#webpage`,
        url,
        name: HOME.meta.title[locale],
        inLanguage: locale,
        isPartOf: ref(WEBSITE_ID),
        mainEntity: ref(PERSON_ID),
        dateModified: CONTENT_UPDATED_AT,
      },
      personNode(),
    ],
  };
}

export function contactJsonLd(locale: Locale): JsonLdGraph {
  const url = abs(locale, '/contact');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      websiteNode(),
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: CONTACT.meta.title[locale],
        inLanguage: locale,
        isPartOf: ref(WEBSITE_ID),
        about: ref(PERSON_ID),
        dateModified: CONTENT_UPDATED_AT,
      },
      personNode(),
    ],
  };
}

function projectNode(sheet: Sheet, id: string, locale: Locale) {
  const { entity } = sheet;
  const byOrganization = entity.creator !== 'person';
  const organizationOf = entity.creator === 'prusa' ? PRUSA : ECONOMIA;
  return {
    '@type': entity.type,
    '@id': id,
    name: sheet.title[locale],
    ...(entity.url ? { url: entity.url } : {}),
    ...(entity.applicationCategory ? { applicationCategory: entity.applicationCategory } : {}),
    ...(entity.type === 'WebApplication' ? { operatingSystem: 'Web browser' } : {}),
    ...(entity.inLanguage ? { inLanguage: entity.inLanguage } : {}),
    creator: byOrganization ? organization(organizationOf) : ref(PERSON_ID),
    ...(byOrganization ? { contributor: ref(PERSON_ID) } : {}),
  };
}

export function sheetJsonLd(locale: Locale, sheet: Sheet): JsonLdGraph {
  const path = `/work/${sheet.slug}`;
  const url = abs(locale, path);
  const projectId = `${abs('en', path)}#project`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      websiteNode(),
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: sheet.meta.title[locale],
        inLanguage: locale,
        isPartOf: ref(WEBSITE_ID),
        author: ref(PERSON_ID),
        about: ref(projectId),
        primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_URL}${sheet.hero.src}` },
        breadcrumb: ref(`${url}#breadcrumb`),
        dateModified: sheet.updatedAt,
      },
      projectNode(sheet, projectId, locale),
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE.name[locale], item: abs(locale) },
          { '@type': 'ListItem', position: 2, name: sheet.title[locale] },
        ],
      },
      personNode(),
    ],
  };
}

/** JSON for a script tag: every `<` is escaped so `</script>` cannot end the element. */
export function serializeJsonLd(graph: object): string {
  return JSON.stringify(graph).replace(/</g, '\\u003c');
}
