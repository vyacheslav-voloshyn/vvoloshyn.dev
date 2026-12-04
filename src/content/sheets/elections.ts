import type { Sheet } from '@/content/types';

const HREF =
  'https://zpravy.aktualne.cz/domaci/parlamentni-volby-2021-vysledky/r~fe2b3768280211eca7d3ac1f6b220ee8/';

export const elections: Sheet = {
  no: 'A-01.8',
  slug: 'elections',
  tpl: 'app',
  title: { en: 'Elections 2021', cs: 'Volby 2021', ru: 'Выборы 2021' },
  kind: { en: 'Live results', cs: 'Živé výsledky', ru: 'Результаты онлайн' },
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
  registerStack: 'React · Serverless',
  stack: ['React', 'Vite', 'React Query', 'Serverless'],
  live: { href: HREF, label: 'zpravy.aktualne.cz' },
  status: { kind: 'production' },
  period: null,
  hero: {
    src: '/work/elections.webp',
    width: 1200,
    height: 827,
    alt: {
      en: 'Top of the 2021 election results on Aktuálně.cz: votes counted, turnout, votes per party and the start of the regional map',
      cs: 'Začátek výsledků voleb 2021 na Aktuálně.cz: sečtené hlasy, účast, hlasy pro strany a začátek mapy krajů',
      ru: 'Начало страницы результатов выборов 2021 на Aktuálně.cz: подсчёт голосов, явка, голоса за партии и начало карты краёв',
    },
  },
  lede: {
    en: "Infographics on Aktuálně.cz with the results of the 2021 election to the Czech Chamber of Deputies. They show how much of the vote is counted, the turnout, each party's share and seats, and the results by region.",
    cs: 'Infografika na Aktuálně.cz s výsledky voleb do Poslanecké sněmovny 2021. Ukazuje, kolik hlasů je sečteno, jaká byla účast, kolik hlasů a mandátů získaly jednotlivé strany a jak se volilo v krajích.',
    ru: 'Инфографика на Aktuálně.cz с итогами выборов в Палату депутатов Чехии 2021 года. Она показывает долю подсчитанных голосов, явку, проценты и мандаты каждой партии и результаты по краям.',
  },
  features: {
    en: [
      'Gauges for the share of votes counted and for turnout.',
      "A bar for each party's share of the vote, with the threshold for entering the Chamber marked.",
      'Seats won by each party, under its bar.',
      'A map of results by region, plus the whole country and votes cast abroad.',
      'A contents list that jumps to coalition options, elected MPs and candidates by preference votes.',
    ],
    cs: [
      'Ukazatele sečtených hlasů a volební účasti.',
      'Sloupec s podílem hlasů pro každou stranu a vyznačená hranice pro vstup do sněmovny.',
      'Počet mandátů každé strany pod jejím sloupcem.',
      'Mapa výsledků v krajích, k tomu celá ČR a hlasy ze zahraničí.',
      'Obsah s odkazy na varianty koalic, zvolené poslance a kandidáty podle preferenčních hlasů.',
    ],
    ru: [
      'Индикаторы подсчитанных голосов и явки.',
      'Столбец с долей голосов для каждой партии и отмеченный порог прохождения в парламент.',
      'Число мандатов каждой партии под её столбцом.',
      'Карта результатов по краям, отдельно вся Чехия и голоса из-за рубежа.',
      'Оглавление со ссылками на варианты коалиций, избранных депутатов и кандидатов по преференциальным голосам.',
    ],
  },
  technicalNote: null,
  notes: {
    en: [
      'An Economia project for Aktuálně.cz.',
      'Data source named on the page: the Czech Statistical Office (ČSÚ).',
    ],
    cs: ['Projekt vydavatelství Economia pro Aktuálně.cz.', 'Zdroj dat uvedený na stránce: ČSÚ.'],
    ru: [
      'Проект Economia для Aktuálně.cz.',
      'Источник данных на странице: Чешское статистическое управление (ČSÚ).',
    ],
  },
  layout: {
    kind: 'assembly',
    image: {
      src: '/work/elections-full.webp',
      width: 1220,
      height: 840,
      alt: {
        en: 'The 2021 election results page at full width, with the contents list, party bars, seats and the regional map',
        cs: 'Stránka s výsledky voleb 2021 v plné šířce: obsah, sloupce stran, mandáty a mapa krajů',
        ru: 'Страница результатов выборов 2021 во всю ширину: оглавление, столбцы партий, мандаты и карта краёв',
      },
    },
    parts: [
      {
        x: 66,
        y: 11,
        dx: -7,
        dy: 11,
        name: { en: 'Count and turnout', cs: 'Sečteno a účast', ru: 'Подсчёт и явка' },
        does: {
          en: 'Share of votes counted, and turnout.',
          cs: 'Kolik hlasů je sečteno a jaká je účast.',
          ru: 'Доля подсчитанных голосов и явка.',
        },
      },
      {
        x: 49.3,
        y: 35.7,
        dx: 7,
        dy: -8,
        name: { en: 'Votes per party', cs: 'Počet hlasů', ru: 'Голоса за партии' },
        does: {
          en: 'Bars per party, with the threshold for entering the Chamber.',
          cs: 'Sloupce stran s hranicí pro vstup do sněmovny.',
          ru: 'Столбцы партий и порог прохождения в парламент.',
        },
      },
      {
        x: 58,
        y: 65,
        dx: 0,
        dy: 10,
        name: { en: 'Seats', cs: 'Mandáty', ru: 'Мандаты' },
        does: {
          en: 'Seats won by each party.',
          cs: 'Mandáty, které získala každá strana.',
          ru: 'Мандаты каждой партии.',
        },
      },
      {
        x: 20,
        y: 44,
        dx: 0,
        dy: 30,
        name: { en: 'Section index', cs: 'Obsah', ru: 'Оглавление' },
        does: {
          en: 'Jump to regions, coalitions, elected MPs and preference votes.',
          cs: 'Odkazy na kraje, koalice, zvolené poslance a preferenční hlasy.',
          ru: 'Переход к краям, коалициям, избранным депутатам и преференциальным голосам.',
        },
      },
      {
        x: 49,
        y: 93,
        dx: -14,
        dy: -4,
        name: { en: 'Regional map', cs: 'Mapa krajů', ru: 'Карта краёв' },
        does: {
          en: 'Results by region.',
          cs: 'Výsledky v krajích.',
          ru: 'Результаты по краям.',
        },
      },
    ],
  },
  entity: { type: 'CreativeWork', url: HREF, creator: 'economia', inLanguage: ['cs'] },
  meta: {
    title: {
      en: 'Elections 2021: live results on election night',
      cs: 'Volby 2021: živé výsledky ve volební noci',
      ru: 'Выборы 2021: результаты в ночь подсчёта',
    },
    description: {
      en: 'Infographics on Aktuálně.cz for the 2021 Czech parliamentary election: count, turnout, party results, seats and a regional map. React and TypeScript at Economia.',
      cs: 'Infografika na Aktuálně.cz k volbám do Poslanecké sněmovny 2021: sečtené hlasy, účast, výsledky stran, mandáty a mapa krajů. React a TypeScript v Economii.',
      ru: 'Инфографика Aktuálně.cz по выборам в Палату депутатов Чехии 2021: подсчёт голосов, явка, результаты партий, мандаты и карта краёв. React и TypeScript в Economia.',
    },
    ogAlt: {
      en: 'Elections 2021 results page on Aktuálně.cz',
      cs: 'Výsledky voleb 2021 na Aktuálně.cz',
      ru: 'Результаты выборов 2021 на Aktuálně.cz',
    },
  },
  updatedAt: '2026-12-04',
};
