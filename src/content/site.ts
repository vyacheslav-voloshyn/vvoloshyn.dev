import type { L } from '@/i18n/locales';

export const SITE: {
  name: L;
  email: string;
  github: string;
  linkedin: string;
  city: L;
  revision: '2026-12';
} = {
  name: { en: 'Vyacheslav Voloshyn', cs: 'Vyacheslav Voloshyn', ru: 'Вячеслав Волошин' },
  email: 'vyacheslav.voloshyn@gmail.com',
  github: 'https://github.com/vyacheslav-voloshyn',
  linkedin: 'https://www.linkedin.com/in/vyacheslav-voloshyn-74ab3b194/',
  city: { en: 'Prague', cs: 'Praha', ru: 'Прага' },
  revision: '2026-12',
};

export const CONTACT_FORM_ENABLED = true;

/** Last content change; `dateModified` of pages without their own date. */
export const CONTENT_UPDATED_AT = '2026-12-04';
