import type { L } from '@/i18n/locales';
import type { SheetSlug } from './sheets';

export type PathEntry = {
  id: 'jumpshot' | 'cool-credit' | 'economia' | 'prusa';
  company: string;
  position: L;
  line: L;
  from: `${number}-${number}`;
  /** null: the current job. */
  to: `${number}-${number}` | null;
  publications?: readonly string[];
  work?: readonly { label: L; slug?: SheetSlug }[];
};

const same = (text: string): L => ({ en: text, cs: text, ru: text });

export const PATH: readonly PathEntry[] = [
  {
    id: 'jumpshot',
    company: 'Jumpshot',
    position: { en: 'Data analyst', cs: 'Datový analytik', ru: 'Аналитик данных' },
    line: {
      en: 'User behaviour data, reports, SQL and Python.',
      cs: 'Data o chování uživatelů, reporty, SQL a Python.',
      ru: 'Данные о поведении пользователей, отчёты, SQL и Python.',
    },
    from: '2019-06',
    to: '2020-07',
  },
  {
    id: 'cool-credit',
    company: 'Cool Credit',
    position: {
      en: 'PHP / React developer',
      cs: 'Vývojář PHP / React',
      ru: 'Разработчик PHP / React',
    },
    line: {
      en: 'Symfony backend and libraries for the APIs of banks, SMS gateways and payment systems.',
      cs: 'Backend v Symfony a knihovny pro API bank, SMS bran a platebních systémů.',
      ru: 'Бэкенд на Symfony и библиотеки для API банков, SMS-шлюзов и платёжных систем.',
    },
    from: '2020-07',
    to: '2022-03',
  },
  {
    id: 'economia',
    company: 'Economia',
    position: {
      en: 'React + TypeScript developer',
      cs: 'Vývojář React + TypeScript',
      ru: 'Разработчик React + TypeScript',
    },
    line: {
      en: 'A media house: election night, live sport, comments, AWS.',
      cs: 'Mediální dům: volební noc, sport živě, komentáře, AWS.',
      ru: 'Медиахолдинг: ночь выборов, спорт онлайн, комментарии, AWS.',
    },
    from: '2022-03',
    to: '2025-06',
    publications: ['Aktuálně.cz', 'Hospodářské noviny'],
    work: [
      {
        label: { en: 'Election night', cs: 'Volební noc', ru: 'Ночь выборов' },
        slug: 'elections',
      },
      { label: { en: 'Live sport', cs: 'Sport živě', ru: 'Спорт онлайн' }, slug: 'live-sports' },
      {
        label: {
          en: 'Comments (Discussions)',
          cs: 'Komentáře (Discussions)',
          ru: 'Комментарии (Discussions)',
        },
      },
      { label: same('Centrum Výběr') },
      { label: same('Pujdu.cz'), slug: 'pujdu' },
    ],
  },
  {
    id: 'prusa',
    company: 'Prusa Research',
    position: { en: 'Fullstack developer', cs: 'Fullstack vývojář', ru: 'Fullstack-разработчик' },
    line: {
      en: 'Prusa Connect, Connect Farm and Connect Local, from idea to implementation.',
      cs: 'Prusa Connect, Connect Farm a Connect Local, od nápadu po implementaci.',
      ru: 'Prusa Connect, Connect Farm и Connect Local: от идеи до реализации.',
    },
    from: '2025-06',
    to: null,
    work: [
      { label: same('Prusa Connect'), slug: 'prusa-connect' },
      { label: same('Connect Farm'), slug: 'connect-farm' },
      { label: same('Connect Local'), slug: 'connect-local' },
    ],
  },
];

/** Whole months from one `YYYY-MM` to another. */
export function monthsBetween(from: string, to: string): number {
  const [fromYear, fromMonth] = from.split('-').map(Number);
  const [toYear, toMonth] = to.split('-').map(Number);
  return (toYear - fromYear) * 12 + (toMonth - fromMonth);
}
