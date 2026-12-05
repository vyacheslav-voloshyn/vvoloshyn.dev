import type { Forms } from '@/i18n/format';
import type { L, Locale } from '@/i18n/locales';
import type { LayerKey } from './types';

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
  rev: { en: 'Sheet set rev.', cs: 'Sada výkresů, rev.', ru: 'Комплект листов, рев.' } satisfies L,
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

/**
 * Project sheet strings. Placeholders, filled by the component: `layouts.exploded.description`
 * and `layouts.assembly.description` {title} (the sheet title); `gap` {mm}.
 */
export const UI = {
  crumbs: { en: 'Sheet navigation', cs: 'Navigace výkresu', ru: 'Навигация по листу' } satisfies L,
  backToRegister: {
    en: '← Drawing register',
    cs: '← Seznam výkresů',
    ru: '← Реестр чертежей',
  } satisfies L,
  /** Link from a sheet to the Path section of the home page. */
  toPath: { en: 'Path →', cs: 'Cesta →', ru: 'Путь →' } satisfies L,
  titleBlock: {
    sheet: { en: 'Sheet', cs: 'Výkres', ru: 'Лист' } satisfies L,
    context: { en: 'Context', cs: 'Kontext', ru: 'Контекст' } satisfies L,
    role: { en: 'Role', cs: 'Role', ru: 'Роль' } satisfies L,
    period: { en: 'Period', cs: 'Období', ru: 'Период' } satisfies L,
    stack: { en: 'Stack', cs: 'Technologie', ru: 'Стек' } satisfies L,
    live: { en: 'Live', cs: 'Web', ru: 'Онлайн' } satisfies L,
    revisions: { en: 'Revisions', cs: 'Revize', ru: 'Ревизии' } satisfies L,
  },
  /** A Path date range read aloud in place of the arrow: "from" + start + "to" + end, or "since" + start when open. */
  from: { en: '', cs: 'od', ru: 'с' } satisfies L,
  to: { en: 'to', cs: 'do', ru: 'по' } satisfies L,
  since: { en: 'since', cs: 'od', ru: 'с' } satisfies L,
  /** Month count for assistive technology, by plural category. */
  months: {
    en: { one: 'month', other: 'months' },
    cs: { one: 'měsíc', few: 'měsíce', many: 'měsíce', other: 'měsíců' },
    ru: { one: 'месяц', few: 'месяца', many: 'месяцев', other: 'месяца' },
  } satisfies Record<Locale, Forms>,
  /** End of an open period, and of the open Path entry. */
  now: { en: 'now', cs: 'dnes', ru: 'сейчас' } satisfies L,
  /** Revision chips in the title block. */
  revisions: {
    a: { en: 'A · Sketch', cs: 'A · Skica', ru: 'A · Эскиз' } satisfies L,
    b: { en: 'B · Wireframe', cs: 'B · Drátěný model', ru: 'B · Каркас' } satisfies L,
    c: { en: 'C · Production', cs: 'C · Provoz', ru: 'C · Продакшен' } satisfies L,
  },
  /** Revision tag in the sheet header. */
  revTags: {
    a: { en: 'REV A · SKETCH', cs: 'REVIZE A · SKICA', ru: 'РЕВ. A · ЭСКИЗ' } satisfies L,
    b: {
      en: 'REV B · WIREFRAME',
      cs: 'REVIZE B · DRÁTĚNÝ MODEL',
      ru: 'РЕВ. B · КАРКАС',
    } satisfies L,
    c: {
      en: 'REV C · IN PRODUCTION',
      cs: 'REVIZE C · V PROVOZU',
      ru: 'РЕВ. C · В ПРОДАКШЕНЕ',
    } satisfies L,
  },
  /** Stamp on a superseded sheet, followed by `status.since`; alone it is the rev tag in the sheet header. */
  superseded: { en: 'SUPERSEDED', cs: 'NAHRAZENO', ru: 'ЗАМЕНЁН' } satisfies L,
  redraw: { en: 'Redraw the sheet', cs: 'Překreslit výkres', ru: 'Перечертить лист' } satisfies L,
  features: { en: 'What was built', cs: 'Co vzniklo', ru: 'Что сделано' } satisfies L,
  technicalNote: {
    en: 'Technical note',
    cs: 'Technická poznámka',
    ru: 'Техническая заметка',
  } satisfies L,
  notes: { en: 'General notes', cs: 'Obecné poznámky', ru: 'Общие примечания' } satisfies L,
  /** Heading, one-line description, and the word in the crumb trail. */
  layouts: {
    exploded: {
      heading: { en: 'Exploded view', cs: 'Rozložený pohled', ru: 'Разнесённый вид' } satisfies L,
      crumb: { en: 'exploded', cs: 'rozložený pohled', ru: 'разнесённый вид' } satisfies L,
      description: {
        en: '{title}, taken apart: from where the data lives to where it runs. Scroll to pull the layers apart.',
        cs: '{title} po vrstvách: od místa, kde leží data, až po provoz. Posouváním stránky vrstvy rozevřete.',
        ru: '{title} по слоям: от места, где лежат данные, до продакшена. Прокрутите страницу, чтобы раздвинуть слои.',
      } satisfies L,
    },
    elevations: {
      heading: { en: 'Elevations', cs: 'Pohledy', ru: 'Виды' } satisfies L,
      crumb: { en: 'elevations', cs: 'pohledy', ru: 'виды' } satisfies L,
      description: {
        en: 'The same page at desktop and phone width, drawn to one scale. Move over view A to place detail C.',
        cs: 'Jedna stránka na počítači a na telefonu, nakreslená v jednom měřítku. Pohybem nad pohledem A umístíte detail C.',
        ru: 'Одна страница на десктопе и на телефоне, начерченная в одном масштабе. Ведите курсором по виду A, чтобы выбрать выносной элемент C.',
      } satisfies L,
    },
    assembly: {
      heading: { en: 'Assembly', cs: 'Sestava', ru: 'Сборочный чертёж' } satisfies L,
      crumb: { en: 'assembly', cs: 'sestava', ru: 'сборочный чертёж' } satisfies L,
      description: {
        en: '{title} with its parts numbered. Point at a balloon or a row to find the part.',
        cs: '{title} s očíslovanými částmi. Najetím na číslo pozice nebo na řádek tabulky část najdete.',
        ru: '{title} с пронумерованными частями. Наведите на номер позиции или на строку таблицы, чтобы найти часть.',
      } satisfies L,
    },
  },
  layers: {
    data: { en: 'Data', cs: 'Data', ru: 'Данные' },
    api: { en: 'API', cs: 'API', ru: 'API' },
    interface: { en: 'Interface', cs: 'Rozhraní', ru: 'Интерфейс' },
    production: { en: 'Production', cs: 'Provoz', ru: 'Продакшен' },
  } satisfies Record<LayerKey, L>,
  /** Exploded view readout of the distance between plates. */
  gap: {
    en: 'LAYER GAP {mm} MM',
    cs: 'MEZERA MEZI VRSTVAMI {mm} MM',
    ru: 'ЗАЗОР МЕЖДУ СЛОЯМИ {mm} ММ',
  } satisfies L,
  /** Column heads of the assembly parts list. */
  parts: {
    item: { en: 'Item', cs: 'Pozice', ru: 'Поз.' } satisfies L,
    part: { en: 'Part', cs: 'Část', ru: 'Часть' } satisfies L,
    does: { en: 'What it does', cs: 'Co dělá', ru: 'Что делает' } satisfies L,
  },
  /** Elevation captions; the component appends the computed scale. */
  views: {
    scale: { en: 'Scale', cs: 'Měřítko', ru: 'Масштаб' } satisfies L,
    a: { en: 'View A · desktop', cs: 'Pohled A · počítač', ru: 'Вид A · десктоп' } satisfies L,
    b: { en: 'View B · phone', cs: 'Pohled B · telefon', ru: 'Вид B · телефон' } satisfies L,
    detail: {
      en: 'Detail C · circle C on view A, enlarged 2 : 1',
      cs: 'Detail C · kružnice C v pohledu A, zvětšeno 2 : 1',
      ru: 'Выносной элемент C · окружность C на виде A, увеличено 2 : 1',
    } satisfies L,
    /** Accessible name of the focusable view A. */
    focus: {
      en: 'View A. Arrow keys move detail C.',
      cs: 'Pohled A. Šipkami posunete detail C.',
      ru: 'Вид A. Стрелки двигают выносной элемент C.',
    } satisfies L,
  },
  pager: {
    label: { en: 'Other sheets', cs: 'Ostatní výkresy', ru: 'Другие листы' } satisfies L,
    previous: { en: 'Previous sheet', cs: 'Předchozí výkres', ru: 'Предыдущий лист' } satisfies L,
    next: { en: 'Next sheet', cs: 'Další výkres', ru: 'Следующий лист' } satisfies L,
  },
};
