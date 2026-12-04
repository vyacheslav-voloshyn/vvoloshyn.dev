import type { Sheet } from '@/content/types';

export const moveCleanMafia: Sheet = {
  no: 'A-01.3',
  slug: 'movecleanmafia',
  tpl: 'site',
  title: { en: 'MoveCleanMafia.cz', cs: 'MoveCleanMafia.cz', ru: 'MoveCleanMafia.cz' },
  kind: { en: 'Services', cs: 'Služby', ru: 'Услуги' },
  context: {
    en: 'Moving and cleaning company',
    cs: 'Stěhovací a úklidová firma',
    ru: 'Компания по переездам и уборке',
  },
  role: { en: 'Idea to production', cs: 'Od nápadu po produkci', ru: 'От идеи до продакшена' },
  registerStack: 'Next.js 16 · Firebase',
  stack: [
    'Next.js 16',
    'React 19',
    'TypeScript',
    'Tailwind',
    'Radix',
    'zod',
    'i18next',
    'Firebase',
    'Resend',
    'Vercel Analytics',
  ],
  live: { href: 'https://movecleanmafia.cz/en', label: 'movecleanmafia.cz' },
  status: { kind: 'production' },
  period: { from: '2025-07', to: '2026-09' },
  hero: {
    src: '/work/mcm-desk.webp',
    width: 1200,
    height: 750,
    alt: {
      en: 'MoveCleanMafia.cz home page in English: the Moving headline over a room full of boxes and the Order button',
      cs: 'Úvodní stránka MoveCleanMafia.cz v angličtině: nadpis Moving nad místností plnou krabic a tlačítko Order',
      ru: 'Главная страница MoveCleanMafia.cz на английском: заголовок Moving на фоне комнаты с коробками и кнопка Order',
    },
  },
  lede: {
    en: 'Website of a moving and cleaning company in Prague, in Czech, English and Ukrainian. It shows the services with their prices and passes every online order to the team in Telegram.',
    cs: 'Web stěhovací a úklidové firmy v Praze, česky, anglicky a ukrajinsky. Ukazuje služby s cenami a každou online objednávku předá týmu do Telegramu.',
    ru: 'Сайт компании по переездам и уборке в Праге, на чешском, английском и украинском. На нём услуги с ценами, а каждый онлайн-заказ уходит команде в Telegram.',
  },
  features: {
    en: [
      'Service pages with their prices, also gathered on the services page.',
      'An online order form: service, date, time of day, address and contact details, checked in the browser and again on the server.',
      'Each order reaches the team in a Telegram chat, and the customer gets a confirmation email in the language of the page.',
      'An admin area behind a login with the list of orders and their status.',
      'Czech, English and Ukrainian, with separate landing pages: moving in all three languages, sofa cleaning in English and Ukrainian.',
    ],
    cs: [
      'Stránky služeb s cenami, souhrnně i na stránce služeb.',
      'Online objednávkový formulář: služba, datum, část dne, adresa a kontakt. Kontroluje se v prohlížeči a znovu na serveru.',
      'Každá objednávka dorazí týmu do chatu v Telegramu a zákazník dostane potvrzení e-mailem v jazyce stránky.',
      'Administrace za přihlášením se seznamem objednávek a jejich stavem.',
      'Čeština, angličtina a ukrajinština a samostatné vstupní stránky: stěhování ve všech třech jazycích, čištění sedaček v angličtině a ukrajinštině.',
    ],
    ru: [
      'Страницы услуг с ценами, все цены собраны и на общей странице услуг.',
      'Форма онлайн-заказа: услуга, дата, время суток, адрес и контакты. Проверяется в браузере и ещё раз на сервере.',
      'Каждый заказ приходит команде в чат в Telegram, а клиент получает подтверждение на почту на языке страницы.',
      'Админка со входом по логину: список заказов и их статусы.',
      'Чешский, английский и украинский, плюс отдельные посадочные страницы: о переезде на всех трёх языках, о химчистке диванов на английском и украинском.',
    ],
  },
  technicalNote: {
    en: [
      'One order form serves every service. The browser checks an order with a zod schema, and the server checks it again with a matching schema before it stores anything.',
      'The order is saved to Firebase first. Only then does the team get it in a Telegram chat and the customer get a confirmation email in the language of the page. Either message can fail without failing the order: it is already stored and waits in the admin area.',
      'Which services the site shows is one switch per service. Turning a service off removes it from the header, the footer, the services page, the sitemap and the order form, and its own page returns a 404. Dropping or bringing back a service is a one-line change.',
    ],
    cs: [
      'Jeden objednávkový formulář slouží všem službám. Prohlížeč objednávku zkontroluje schématem zod a server ji před uložením zkontroluje znovu odpovídajícím schématem.',
      'Objednávka se nejdřív uloží do Firebase. Teprve potom ji tým dostane do chatu v Telegramu a zákazník potvrzení e-mailem v jazyce stránky. Kterákoli z těch zpráv může selhat, aniž by selhala objednávka: ta je už uložená a čeká v administraci.',
      'Které služby web ukazuje, určuje jeden přepínač pro každou službu. Vypnutá služba zmizí z hlavičky, patičky, stránky služeb, sitemapy i objednávkového formuláře a její vlastní stránka vrátí 404. Stáhnout nebo vrátit službu znamená změnit jeden řádek.',
    ],
    ru: [
      'Одна форма заказа обслуживает все услуги. Браузер проверяет заказ схемой zod, а сервер перед сохранением проверяет его ещё раз такой же по содержанию схемой.',
      'Сначала заказ сохраняется в Firebase. Только после этого команда получает его в чат в Telegram, а клиент получает подтверждение на почту на языке страницы. Любое из этих сообщений может не дойти, но заказ от этого не пропадёт: он уже сохранён и ждёт в админке.',
      'Какие услуги показывает сайт, решает один переключатель на каждую услугу. Выключенная услуга исчезает из шапки, подвала, страницы услуг, карты сайта и формы заказа, а её собственная страница отдаёт 404. Чтобы убрать или вернуть услугу, достаточно поменять одну строку.',
    ],
  },
  notes: {
    en: [
      'Next.js 16, React 19, TypeScript, Tailwind and Radix UI.',
      'Orders checked with zod, stored in Firebase; email through Resend.',
      'i18next translations in three languages; Vercel Analytics.',
    ],
    cs: [
      'Next.js 16, React 19, TypeScript, Tailwind a Radix UI.',
      'Objednávky kontroluje zod a ukládá Firebase, e-maily jdou přes Resend.',
      'Překlady přes i18next ve třech jazycích, Vercel Analytics.',
    ],
    ru: [
      'Next.js 16, React 19, TypeScript, Tailwind и Radix UI.',
      'Заказы проверяет zod и хранит Firebase, письма уходят через Resend.',
      'Переводы на i18next на трёх языках, Vercel Analytics.',
    ],
  },
  layout: {
    kind: 'elevations',
    desktop: {
      src: '/work/mcm-desk-full.webp',
      width: 1440,
      height: 900,
      alt: {
        en: 'MoveCleanMafia.cz on a wide desktop screen: the navigation with services, prices, partnership and contact above the moving section',
        cs: 'MoveCleanMafia.cz na širokém monitoru: navigace se službami, cenami, partnerstvím a kontaktem nad sekcí o stěhování',
        ru: 'MoveCleanMafia.cz на широком экране: меню с услугами, ценами, партнёрством и контактами над блоком о переезде',
      },
    },
    phone: {
      src: '/work/mcm-mob.webp',
      width: 390,
      height: 844,
      alt: {
        en: 'MoveCleanMafia.cz on a phone: the moving section, the Order button and the floating booking button',
        cs: 'MoveCleanMafia.cz na telefonu: sekce o stěhování, tlačítko Order a plovoucí tlačítko objednávky',
        ru: 'MoveCleanMafia.cz на телефоне: блок о переезде, кнопка Order и плавающая кнопка заказа',
      },
    },
    detail: [24, 42],
  },
  entity: {
    type: 'WebSite',
    url: 'https://movecleanmafia.cz',
    creator: 'person',
    inLanguage: ['cs', 'en', 'uk'],
  },
  meta: {
    title: {
      en: 'MoveCleanMafia.cz: website of a moving company',
      cs: 'MoveCleanMafia.cz: web stěhovací firmy',
      ru: 'MoveCleanMafia.cz: сайт компании по переездам',
    },
    description: {
      en: 'Website of a moving and cleaning company in Prague: service pages with prices, an online order form that reaches the team in Telegram, in three languages.',
      cs: 'Web stěhovací a úklidové firmy v Praze: stránky služeb s cenami, online objednávka, která dorazí týmu do Telegramu, česky, anglicky a ukrajinsky.',
      ru: 'Сайт компании по переездам и уборке в Праге: страницы услуг с ценами, онлайн-заказ, который сразу приходит команде в Telegram, на трёх языках.',
    },
    ogAlt: {
      en: 'MoveCleanMafia.cz, website of a moving and cleaning company in Prague',
      cs: 'MoveCleanMafia.cz, web stěhovací a úklidové firmy v Praze',
      ru: 'MoveCleanMafia.cz, сайт компании по переездам и уборке в Праге',
    },
  },
  updatedAt: '2026-12-04',
};
