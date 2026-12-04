import type { Sheet } from '@/content/types';

export const connectFarm: Sheet = {
  no: 'A-01.5',
  slug: 'connect-farm',
  tpl: 'app',
  title: { en: 'Connect Farm', cs: 'Connect Farm', ru: 'Connect Farm' },
  kind: { en: 'Print-farm ops', cs: 'Provoz tiskové farmy', ru: 'Управление фермой 3D-печати' },
  context: { en: 'Prusa Research', cs: 'Prusa Research', ru: 'Prusa Research' },
  role: {
    en: 'Fullstack · idea to implementation',
    cs: 'Fullstack · od nápadu po implementaci',
    ru: 'Fullstack · от идеи до реализации',
  },
  registerStack: {
    en: 'Dashboard · API · Live data',
    cs: 'Přehled · API · Živá data',
    ru: 'Дашборд · API · Онлайн-данные',
  },
  stack: null,
  live: { href: 'https://connect.prusa3d.com', label: 'connect.prusa3d.com' },
  status: { kind: 'production' },
  period: { from: '2025-06', to: null },
  hero: {
    src: '/work/farm-dashboard.webp',
    width: 1200,
    height: 858,
    alt: {
      en: 'Connect Farm dashboard: printers by state and model, fleet counters and the progress of active orders',
      cs: 'Přehled Connect Farm: tiskárny podle stavu a modelu, počítadla farmy a průběh aktivních zakázek',
      ru: 'Дашборд Connect Farm: принтеры по статусу и модели, счётчики фермы и ход активных заказов',
    },
  },
  lede: {
    en: 'Print-farm management on top of Prusa Connect: orders with deadlines and progress, printers, files and quality, with a dashboard of the whole farm.',
    cs: 'Správa tiskové farmy nad Prusa Connect: zakázky s termíny a průběhem, tiskárny, soubory a kvalita, s přehledem celé farmy.',
    ru: 'Управление фермой 3D-печати на базе Prusa Connect: заказы со сроками и ходом выполнения, принтеры, файлы и качество, плюс дашборд всей фермы.',
  },
  features: {
    en: [
      'Orders: you enter the part and the number of pieces, and the order shows its status, progress, planned finish date and estimated completion.',
      'Connect Farm sends each order to printers that have the matching material loaded.',
      'The operator removes a finished part and confirms it, and the printer starts the next job.',
      'A dashboard with printers by state and by model, counters of active, online, failing and total printers, and the progress of active orders.',
      'Orders sorted into draft, processing, finished and cancelled, with search by name and filters by label.',
      'Roles decide what each person in the organisation sees and does.',
    ],
    cs: [
      'Zakázky: zadáte díl a počet kusů a zakázka ukazuje stav, průběh, plánovaný termín dokončení a odhad, kdy bude hotová.',
      'Connect Farm posílá každou zakázku na tiskárny, které mají zavedený správný materiál.',
      'Operátor sejme hotový díl a potvrdí ho, tiskárna pak spustí další úlohu.',
      'Přehled s tiskárnami podle stavu a modelu, počítadly aktivních, připojených, chybových a všech tiskáren a průběhem aktivních zakázek.',
      'Zakázky rozdělené na koncepty, rozpracované, dokončené a zrušené, s hledáním podle názvu a filtry podle štítků.',
      'Role určují, co kdo v organizaci vidí a co smí dělat.',
    ],
    ru: [
      'Заказы: вы указываете деталь и количество, а заказ показывает статус, ход выполнения, плановую дату завершения и расчётное время готовности.',
      'Connect Farm отправляет каждый заказ на принтеры, в которые заправлен нужный материал.',
      'Оператор снимает готовую деталь и подтверждает её, после чего принтер начинает следующее задание.',
      'Дашборд: принтеры по статусу и модели; счётчики активных, подключённых и всех принтеров, а также принтеров с ошибкой; ход активных заказов.',
      'Заказы разбиты на вкладки «Черновики», «В работе», «Завершённые» и «Отменённые», есть поиск по названию и фильтр по меткам.',
      'Роли определяют, что каждый в организации видит и что может делать.',
    ],
  },
  technicalNote: {
    en: [
      'Work on a farm starts with an order: a part, a number of pieces and the date they are needed by. Connect Farm turns that order into print jobs on printers with the matching material loaded.',
      'For every order the screen shows how many pieces are done, the planned finish date and the estimated completion, so the operator can compare the two dates.',
    ],
    cs: [
      'Na farmě se zadává zakázka: díl, počet kusů a datum, do kdy jsou potřeba. Connect Farm z ní udělá tiskové úlohy na tiskárnách se správným materiálem.',
      'U každé zakázky je vidět, kolik kusů je hotových, plánovaný termín a odhad dokončení, takže operátor může obě data porovnat.',
    ],
    ru: [
      'На ферме работа начинается с заказа: какая деталь, сколько штук и к какой дате они нужны. Connect Farm превращает заказ в задания печати на принтерах с подходящим материалом.',
      'По каждому заказу видны число готовых деталей, плановая дата завершения и расчётное время готовности, так что оператор может сравнить эти две даты.',
    ],
  },
  notes: {
    en: [
      'Part of Prusa Connect. Work inside the Prusa Connect team, from idea to implementation.',
      'Order and user names are blurred on these screens.',
      'The product is marked beta on its own screens.',
    ],
    cs: [
      'Součást Prusa Connect. Práce v týmu Prusa Connect, od nápadu po implementaci.',
      'Názvy zakázek a jména uživatelů jsou na snímcích rozmazané.',
      'Na vlastních obrazovkách je produkt označený jako beta.',
    ],
    ru: [
      'Часть Prusa Connect. Работа в команде Prusa Connect, от идеи до реализации.',
      'Названия заказов и имена пользователей на скриншотах размыты.',
      'В интерфейсе продукта стоит пометка «бета».',
    ],
  },
  layout: {
    kind: 'assembly',
    image: {
      src: '/work/farm-dashboard-full.webp',
      width: 1400,
      height: 1000,
      alt: {
        en: 'Full Connect Farm dashboard with the side navigation, the fleet chart, four counters and the order table',
        cs: 'Celý přehled Connect Farm s bočním menu, grafem farmy, čtyřmi počítadly a tabulkou zakázek',
        ru: 'Дашборд Connect Farm целиком: боковое меню, диаграмма фермы, четыре счётчика и таблица заказов',
      },
    },
    parts: [
      {
        x: 9.8,
        y: 16.8,
        dx: 8,
        dy: -8,
        name: { en: 'Navigation', cs: 'Navigace', ru: 'Навигация' },
        does: {
          en: 'Orders, printers, files, quality and management in one place.',
          cs: 'Zakázky, tiskárny, soubory, kvalita a správa na jednom místě.',
          ru: 'Заказы, принтеры, файлы, качество и управление в одном меню.',
        },
      },
      {
        x: 32,
        y: 45,
        dx: -8,
        dy: 12,
        name: { en: 'Fleet chart', cs: 'Graf farmy', ru: 'Диаграмма фермы' },
        does: {
          en: 'Printers by state and by model.',
          cs: 'Tiskárny podle stavu a modelu.',
          ru: 'Принтеры по статусу и модели.',
        },
      },
      {
        x: 83,
        y: 40,
        dx: 0,
        dy: 20,
        name: { en: 'Fleet counters', cs: 'Počítadla', ru: 'Счётчики' },
        does: {
          en: 'Active, online, failing and total printers.',
          cs: 'Aktivní, připojené, chybové a všechny tiskárny.',
          ru: 'Число активных, подключённых и всех принтеров, а также принтеров с ошибкой.',
        },
      },
      {
        x: 56.5,
        y: 79,
        dx: -10,
        dy: -7,
        name: { en: 'Order pipeline', cs: 'Stav zakázek', ru: 'Поток заказов' },
        does: {
          en: 'Counts of draft, processing and completed orders.',
          cs: 'Počty konceptů, rozpracovaných a dokončených zakázek.',
          ru: 'Число черновиков, заказов в работе и завершённых.',
        },
      },
      {
        x: 74.5,
        y: 90,
        dx: 8,
        dy: -9,
        name: { en: 'Deadlines', cs: 'Termíny', ru: 'Сроки' },
        does: {
          en: 'Deadline and estimated completion for every order.',
          cs: 'Termín a odhad dokončení u každé zakázky.',
          ru: 'Срок и расчётное время готовности по каждому заказу.',
        },
      },
    ],
  },
  entity: { type: 'WebApplication', url: 'https://connect.prusa3d.com', creator: 'prusa' },
  meta: {
    title: {
      en: 'Connect Farm: print-farm management',
      cs: 'Connect Farm: správa tiskové farmy',
      ru: 'Connect Farm: управление фермой 3D-печати',
    },
    description: {
      en: 'Connect Farm, print-farm management on top of Prusa Connect: orders with deadlines and progress, a fleet dashboard, roles. Fullstack work at Prusa Research.',
      cs: 'Connect Farm, správa tiskové farmy nad Prusa Connect: zakázky s termíny a průběhem, přehled tiskáren, role. Fullstack vývoj v Prusa Research.',
      ru: 'Connect Farm, управление фермой 3D-печати на базе Prusa Connect: заказы со сроками и ходом выполнения, дашборд принтеров, роли. Fullstack в Prusa Research.',
    },
    ogAlt: {
      en: 'Connect Farm dashboard with the fleet chart and active orders',
      cs: 'Přehled Connect Farm s grafem farmy a aktivními zakázkami',
      ru: 'Дашборд Connect Farm с диаграммой фермы и активными заказами',
    },
  },
  updatedAt: '2026-12-04',
};
