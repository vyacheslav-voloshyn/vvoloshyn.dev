/** Millimetres per CSS pixel. */
export const PX_MM = 0.2646;

/** The `id` of the sticky site header. */
export const HEADER_ID = 'site-header';

/** Formats a number with one decimal in the language of the page, so cs and ru get a comma. */
export const oneDecimal = () =>
  new Intl.NumberFormat(document.documentElement.lang, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
