import type { Sheet } from '@/content/types';

export const pujdu: Sheet = {
  no: 'A-01.7',
  slug: 'pujdu',
  tpl: 'site',
  title: { en: 'Pujdu.cz', cs: 'Pujdu.cz', ru: 'Pujdu.cz' },
  kind: { en: 'Scheduling', cs: 'Plánování', ru: 'Планирование' },
  context: { en: 'Economia', cs: 'Economia', ru: 'Economia' },
  role: {
    en: 'React · TypeScript at Economia',
    cs: 'React · TypeScript v Economii',
    ru: 'React · TypeScript в Economia',
  },
  registerStack: 'Next.js · Prisma',
  stack: ['Next.js', 'Prisma', 'React Query', 'zustand', 'Tailwind'],
  live: null,
  status: {
    kind: 'superseded',
    since: '2026-12',
    note: {
      en: 'pujdu.cz redirects to centrum.cz. Checked on 2026-12-04.',
      cs: 'pujdu.cz přesměrovává na centrum.cz. Ověřeno 2026-12-04.',
      ru: 'pujdu.cz перенаправляет на centrum.cz. Проверено 2026-12-04.',
    },
  },
  period: null,
  hero: {
    src: '/work/pujdu.webp',
    width: 1200,
    height: 849,
    alt: {
      en: 'Pujdu.cz meeting card with the meeting types, a sample pub meeting and the hourly calendar below',
      cs: 'Karta schůzky na Pujdu.cz s typy akcí, ukázkovou schůzkou v hospodě a kalendářem po hodinách',
      ru: 'Карточка встречи на Pujdu.cz: форматы встреч, пример встречи в пабе и почасовой календарь',
    },
  },
  lede: {
    en: "Pujdu.cz was an Economia web app for coordinating meetings and people's availability. You picked the kind of meeting, gave it a name, a description and a place, then marked the time on an hourly calendar.",
    cs: 'Pujdu.cz byla webová aplikace vydavatelství Economia pro plánování schůzek a sladění toho, kdy kdo může. Uživatel vybral typ akce, napsal název, popis a místo a čas označil v kalendáři po hodinách.',
    ru: 'Pujdu.cz был веб-приложением издательства Economia для планирования встреч и согласования свободного времени участников. Пользователь выбирал формат встречи, писал название, описание и место, а время отмечал в почасовом календаре.',
  },
  features: {
    en: [
      'Meeting types to start from: pub, get-together, sport, culture and party.',
      "A card with the meeting's name, a short description and the place.",
      'A month view with an hourly timeline and a Today button.',
      'Time presets such as half a day or until closing time.',
    ],
    cs: [
      'Typ akce na začátek: hospoda, setkání, sport, kultura nebo párty.',
      'Karta schůzky s názvem, krátkým popisem a místem.',
      'Měsíční kalendář s časovou osou po hodinách a tlačítkem Dnes.',
      'Předvolby času, třeba půl dne nebo do zavíračky.',
    ],
    ru: [
      'Форматы на выбор: паб, встреча, спорт, культура или вечеринка.',
      'Карточка встречи с названием, коротким описанием и местом.',
      'Календарь на месяц с почасовой шкалой и кнопкой «Сегодня».',
      'Готовые варианты времени, например полдня или до закрытия.',
    ],
  },
  technicalNote: null,
  notes: {
    en: ['Next.js and Prisma, with React Query, zustand and Tailwind.'],
    cs: ['Next.js a Prisma, k tomu React Query, zustand a Tailwind.'],
    ru: ['Next.js и Prisma, плюс React Query, zustand и Tailwind.'],
  },
  layout: {
    kind: 'exploded',
    layers: {
      data: {
        parts: 'Prisma',
        does: {
          en: 'Meetings, people and their availability.',
          cs: 'Schůzky, lidé a to, kdy kdo může.',
          ru: 'Встречи, участники и их свободное время.',
        },
      },
      api: {
        parts: 'Next.js',
        does: {
          en: 'The server side of the app.',
          cs: 'Serverová část aplikace.',
          ru: 'Серверная часть приложения.',
        },
      },
      interface: {
        parts: 'React Query · zustand · Tailwind',
        does: {
          en: 'Meeting card, meeting types and the hourly calendar.',
          cs: 'Karta schůzky, typy akcí a kalendář po hodinách.',
          ru: 'Карточка встречи, форматы и почасовой календарь.',
        },
      },
      production: {
        parts: 'pujdu.cz',
        does: {
          en: 'Closed: the domain redirects to centrum.cz.',
          cs: 'Mimo provoz, doména přesměrovává na centrum.cz.',
          ru: 'Закрыт: домен перенаправляет на centrum.cz.',
        },
      },
    },
  },
  entity: { type: 'WebApplication', creator: 'economia' },
  meta: {
    title: {
      en: 'Pujdu.cz: scheduling meetings',
      cs: 'Pujdu.cz: plánování schůzek',
      ru: 'Pujdu.cz: планирование встреч',
    },
    description: {
      en: 'Pujdu.cz, a scheduling web app from Economia for coordinating meetings and availability. React and TypeScript work; the domain now redirects to centrum.cz.',
      cs: 'Pujdu.cz, webová aplikace vydavatelství Economia pro plánování schůzek a sladění časů. React a TypeScript; doména dnes přesměrovává na centrum.cz.',
      ru: 'Pujdu.cz, веб-приложение издательства Economia для планирования встреч и согласования времени. React и TypeScript; домен теперь ведёт на centrum.cz.',
    },
    ogAlt: {
      en: 'Pujdu.cz meeting card and hourly calendar',
      cs: 'Karta schůzky a kalendář na Pujdu.cz',
      ru: 'Карточка встречи и календарь Pujdu.cz',
    },
  },
  updatedAt: '2026-12-04',
};
