import type { L } from '@/i18n/locales';
import { SHELL, UI } from './ui';

/**
 * Home page copy. The H1 is `SITE.name`, a slash, then `tagline`; the slash is markup.
 * `meta.title` is the absolute home title (no template).
 */
export const HOME = {
  tagline: {
    en: 'built & shipped',
    cs: 'navrženo a spuštěno',
    ru: 'спроектировано и запущено',
  } satisfies L,
  chain: {
    label: {
      en: 'The chain one person carries',
      cs: 'Řetězec v rukou jednoho člověka',
      ru: 'Цепочка в руках одного человека',
    } satisfies L,
    steps: [
      { en: 'Data', cs: 'Data', ru: 'Данные' },
      { en: 'Idea', cs: 'Nápad', ru: 'Идея' },
      { en: 'Interface', cs: 'Rozhraní', ru: 'Интерфейс' },
      { en: 'Production', cs: 'Provoz', ru: 'Продакшен' },
    ] satisfies readonly L[],
  },
  lede: {
    en: 'Fullstack developer in Prague. I take a product from raw data and the first idea through the interface to production.',
    cs: 'Fullstack vývojář v Praze. Produkt vedu od surových dat a prvního nápadu přes rozhraní až do provozu.',
    ru: 'Fullstack-разработчик в Праге. Веду продукт от сырых данных и первой идеи через интерфейс до продакшена.',
  } satisfies L,
  /** Title block beside the hero; the values (09, 2026-12, 1 : 1) come from data. */
  titleBlock: {
    title: { en: 'Drawing register', cs: 'Seznam výkresů', ru: 'Реестр чертежей' } satisfies L,
    sheets: { en: 'SHEETS', cs: 'VÝKRESY', ru: 'ЛИСТОВ' } satisfies L,
    rev: { en: 'REV', cs: 'REVIZE', ru: 'РЕВ.' } satisfies L,
    scale: { en: 'SCALE', cs: 'MĚŘÍTKO', ru: 'МАСШТАБ' } satisfies L,
    drawn: { en: 'DRAWN', cs: 'KRESLIL', ru: 'РАЗРАБ.' } satisfies L,
    drawnBy: { en: 'V. Voloshyn', cs: 'V. Voloshyn', ru: 'В. Волошин' } satisfies L,
  },
  register: {
    sheet: { en: 'Sheet', cs: 'Výkres', ru: 'Лист' } satisfies L,
    title: { en: 'Title', cs: 'Název', ru: 'Название' } satisfies L,
    kind: { en: 'Kind', cs: 'Typ', ru: 'Тип' } satisfies L,
    stack: { en: 'Stack', cs: 'Technologie', ru: 'Стек' } satisfies L,
    rev: { en: 'Rev', cs: 'Rev.', ru: 'Рев.' } satisfies L,
    /** Rev cell of a sheet in production. */
    current: { en: 'Rev C', cs: 'Rev. C', ru: 'Рев. C' } satisfies L,
    /** Rev cell of a superseded sheet. */
    superseded: { en: 'Superseded', cs: 'Nahrazeno', ru: 'Заменён' } satisfies L,
  },
  path: {
    heading: SHELL.path,
    line: {
      en: 'Drawn to scale in months.',
      cs: 'Nakresleno v měřítku, jednotkou je měsíc.',
      ru: 'Начерчено в масштабе по месяцам.',
    } satisfies L,
    /** End of the open entry's `from → to`. */
    now: UI.now,
  },
  meta: {
    title: {
      en: 'Vyacheslav Voloshyn, fullstack developer in Prague',
      cs: 'Vyacheslav Voloshyn, fullstack vývojář v Praze',
      ru: 'Вячеслав Волошин, fullstack-разработчик в Праге',
    } satisfies L,
    description: {
      en: 'Fullstack developer in Prague. A booking system and a clinic site taken from idea to production, work on Prusa Connect, live election and sport graphics.',
      cs: 'Fullstack vývojář v Praze. Rezervační systém a web kliniky od nápadu až do provozu, fullstack vývoj na Prusa Connect, živá grafika k volbám a sportu.',
      ru: 'Fullstack-разработчик в Праге. Онлайн-запись и сайт клиники от идеи до продакшена, fullstack-разработка в Prusa Connect, live-графика выборов и спорта.',
    } satisfies L,
  },
};
