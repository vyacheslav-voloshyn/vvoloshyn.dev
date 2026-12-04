import type { L } from '@/i18n/locales';

/** Theme button: the visible words name the two materials, the label names the action. */
export const THEME: { label: L; film: L; cyanotype: L } = {
  label: {
    en: 'Switch material between drafting film and cyanotype',
    cs: 'Přepnout materiál: kreslicí fólie nebo kyanotypie',
    ru: 'Переключить материал: чертёжная плёнка или цианотипия',
  },
  film: { en: 'Film', cs: 'Fólie', ru: 'Плёнка' },
  cyanotype: { en: 'Cyanotype', cs: 'Kyanotypie', ru: 'Цианотипия' },
};

export const SHELL = {
  skip: {
    en: 'Skip to content',
    cs: 'Přeskočit na obsah',
    ru: 'Перейти к содержимому',
  } satisfies L,
  home: { en: 'Home', cs: 'Domů', ru: 'На главную' } satisfies L,
  sheetSet: {
    en: 'Sheet set',
    cs: 'Sada výkresů',
    ru: 'Комплект листов',
  } satisfies L,
  nav: { en: 'Sections', cs: 'Sekce', ru: 'Разделы' } satisfies L,
  work: { en: 'Work', cs: 'Práce', ru: 'Работы' } satisfies L,
  path: { en: 'Path', cs: 'Cesta', ru: 'Путь' } satisfies L,
  contact: { en: 'Contact', cs: 'Kontakt', ru: 'Контакты' } satisfies L,
  language: { en: 'Language', cs: 'Jazyk', ru: 'Язык' } satisfies L,
  rev: { en: 'Sheet set rev.', cs: 'Sada výkresů, rev.', ru: 'Комплект листов, ред.' } satisfies L,
  drawn: { en: 'Drawn in Prague', cs: 'Nakresleno v Praze', ru: 'Начерчено в Праге' } satisfies L,
  footer: { en: 'Site footer', cs: 'Patička webu', ru: 'Подвал сайта' } satisfies L,
  github: { en: 'GitHub', cs: 'GitHub', ru: 'GitHub' } satisfies L,
  linkedin: { en: 'LinkedIn', cs: 'LinkedIn', ru: 'LinkedIn' } satisfies L,
  motion: {
    en: 'Reduce motion is on in your system, so the drawings are shown finished: no revisions, no layers pulling apart.',
    cs: 'V systému je zapnuté omezení pohybu, takže jsou výkresy hned hotové: bez revizí a bez rozevírání vrstev.',
    ru: 'В системе включено «Уменьшение движения», поэтому чертёж показан сразу готовым: без ревизий, без раздвигания слоёв.',
  } satisfies L,
  motionLabel: {
    en: 'Motion setting',
    cs: 'Nastavení pohybu',
    ru: 'Настройка движения',
  } satisfies L,
  motionForce: {
    en: 'Show motion anyway',
    cs: 'Přesto zobrazit pohyb',
    ru: 'Всё равно показать движение',
  } satisfies L,
};
