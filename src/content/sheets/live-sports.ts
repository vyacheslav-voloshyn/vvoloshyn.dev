import type { Sheet } from '@/content/types';

const HREF =
  'https://sport.aktualne.cz/kvalifikace-ms-ve-fotbale-zive-cesko-faerske-ostrovy/r~9ca10e4c031811f0b589ac1f6b220ee8/';

export const liveSports: Sheet = {
  no: 'A-01.9',
  slug: 'live-sports',
  tpl: 'app',
  title: { en: 'Live Sports Stats', cs: 'Živé statistiky', ru: 'Live-статистика' },
  kind: { en: 'Real time', cs: 'V reálném čase', ru: 'В реальном времени' },
  context: {
    en: 'Aktuálně.cz, Economia',
    cs: 'Aktuálně.cz, Economia',
    ru: 'Aktuálně.cz, Economia',
  },
  role: {
    en: 'React · TypeScript at Economia',
    cs: 'React · TypeScript v Economii',
    ru: 'React · TypeScript в Economia',
  },
  registerStack: 'React · AWS Lambda',
  stack: ['React', 'styled-components', 'Vite', 'AWS', 'Lambda', 'React Query'],
  live: { href: HREF, label: 'sport.aktualne.cz' },
  status: { kind: 'production' },
  period: null,
  hero: {
    src: '/work/sport.webp',
    width: 1200,
    height: 1002,
    alt: {
      en: 'Match centre on sport.aktualne.cz after the Czechia v Faroe Islands qualifier: score, scorers and the match timeline',
      cs: 'Zápasové centrum na sport.aktualne.cz po kvalifikačním zápase Česka s Faerskými ostrovy: skóre, střelci a časová osa zápasu',
      ru: 'Матч-центр на sport.aktualne.cz по окончании отборочного матча Чехии с Фарерскими островами: счёт, авторы голов и хронология матча',
    },
  },
  lede: {
    en: 'A live match centre for football on Aktuálně.cz, embedded in the article about the match. During play it shows the score, the scorers, match events and player statistics.',
    cs: 'Živé zápasové centrum pro fotbal na Aktuálně.cz, vložené do článku o zápase. Během hry ukazuje skóre, střelce, události zápasu a statistiky hráčů.',
    ru: 'Футбольный матч-центр на Aktuálně.cz, встроенный в статью о матче. Во время игры в нём видны счёт, авторы голов, события матча и статистика игроков.',
  },
  features: {
    en: [
      'Score with the half-time result and the match status.',
      'Goal scorers with the minute of each goal.',
      'A timeline for each team with goals, cards and substitutions.',
      'Tabs for live commentary, line-ups and statistics.',
    ],
    cs: [
      'Skóre s výsledkem poločasu a stavem zápasu.',
      'Střelci gólů s minutou, kdy skórovali.',
      'Časová osa pro každý tým s góly, kartami a střídáními.',
      'Záložky s online přenosem, sestavami a statistikami.',
    ],
    ru: [
      'Счёт, результат первого тайма и статус матча.',
      'Авторы голов с минутой каждого гола.',
      'Хронология для каждой команды: голы, карточки и замены.',
      'Вкладки с текстовой трансляцией, составами и статистикой.',
    ],
  },
  technicalNote: null,
  notes: {
    en: [
      'An Economia project for Aktuálně.cz.',
      'The screenshot shows the World Cup qualifier Czechia against the Faroe Islands after the final whistle.',
    ],
    cs: [
      'Projekt vydavatelství Economia pro Aktuálně.cz.',
      'Na snímku je kvalifikace MS Česko proti Faerským ostrovům po konci zápasu.',
    ],
    ru: [
      'Проект Economia для Aktuálně.cz.',
      'На скриншоте отборочный матч чемпионата мира между Чехией и Фарерскими островами после финального свистка.',
    ],
  },
  layout: {
    kind: 'exploded',
    layers: {
      data: {
        parts: { en: 'Live match data', cs: 'Živá data zápasu', ru: 'Данные матча онлайн' },
        does: {
          en: 'Score, match events and player statistics.',
          cs: 'Skóre, události zápasu a statistiky hráčů.',
          ru: 'Счёт, события матча и статистика игроков.',
        },
      },
      api: {
        parts: 'AWS Lambda',
        does: {
          en: 'Server functions for the match centre.',
          cs: 'Serverové funkce pro zápasové centrum.',
          ru: 'Серверные функции матч-центра.',
        },
      },
      interface: {
        parts: 'React · styled-components · Vite · React Query',
        does: {
          en: 'The match centre, updated during play.',
          cs: 'Zápasové centrum, které se během hry aktualizuje.',
          ru: 'Матч-центр, который обновляется по ходу игры.',
        },
      },
      production: {
        parts: 'sport.aktualne.cz',
        does: {
          en: 'Placed in the article about the match.',
          cs: 'Vložené do článku o zápase.',
          ru: 'Встроен в статью о матче.',
        },
      },
    },
  },
  entity: { type: 'CreativeWork', url: HREF, creator: 'economia', inLanguage: ['cs'] },
  meta: {
    title: {
      en: 'Live Sports Stats: football match centre',
      cs: 'Živé statistiky: fotbalové zápasy online',
      ru: 'Live-статистика футбольных матчей',
    },
    description: {
      en: 'Live football match centre on Aktuálně.cz: score, scorers, a match timeline, line-ups and statistics while the match is on. React and TypeScript at Economia.',
      cs: 'Živé zápasové centrum na Aktuálně.cz: skóre, střelci, časová osa, sestavy a statistiky během zápasu. React a TypeScript v Economii.',
      ru: 'Футбольный матч-центр на Aktuálně.cz: счёт, авторы голов, хронология, составы и статистика по ходу матча. React и TypeScript в Economia.',
    },
    ogAlt: {
      en: 'Sheet A-01.9: Live Sports Stats, real time',
      cs: 'Výkres A-01.9: Live Sports Stats, v reálném čase',
      ru: 'Лист A-01.9: Live Sports Stats, в реальном времени',
    },
  },
  updatedAt: '2026-12-04',
};
