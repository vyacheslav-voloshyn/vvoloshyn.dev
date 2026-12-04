import type { L } from '@/i18n/locales';

/** Theme button: the visible words name the two materials, the label names the action. */
export const THEME: { label: L; film: L; cyanotype: L } = {
  label: {
    en: 'Switch material between drafting film and cyanotype',
    cs: 'Přepnout materiál: výkresová fólie nebo kyanotypie',
    ru: 'Переключить материал: чертёжная плёнка или цианотипия',
  },
  film: { en: 'Film', cs: 'Fólie', ru: 'Плёнка' },
  cyanotype: { en: 'Cyanotype', cs: 'Kyanotypie', ru: 'Цианотипия' },
};
