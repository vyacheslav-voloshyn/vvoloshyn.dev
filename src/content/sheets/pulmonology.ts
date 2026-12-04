import type { Sheet } from '@/content/types';

export const pulmonology: Sheet = {
  no: 'A-01.2',
  slug: 'pulmonology',
  tpl: 'site',
  title: { en: 'Pulmonology.cz', cs: 'Pulmonology.cz', ru: 'Pulmonology.cz' },
  kind: { en: 'Clinic site', cs: 'Web kliniky', ru: 'Сайт клиники' },
  context: {
    en: 'Pulmonology clinic',
    cs: 'Plicní klinika',
    ru: 'Пульмонологическая клиника',
  },
  role: { en: 'Idea to production', cs: 'Od nápadu po produkci', ru: 'От идеи до продакшена' },
  registerStack: 'Next.js 16 · i18next',
  stack: [
    'Next.js 16',
    'React 19',
    'TypeScript',
    'Tailwind',
    'Radix',
    'react-hook-form',
    'zod',
    'i18next',
    'Firebase',
    'Google Maps',
    'Resend',
    'Vercel Analytics',
  ],
  live: { href: 'https://pulmonology.cz/cs', label: 'pulmonology.cz' },
  status: { kind: 'production' },
  period: { from: '2025-06', to: '2026-08' },
  hero: {
    src: '/work/pulmo-desk.webp',
    width: 1200,
    height: 750,
    alt: {
      en: 'Pulmonology.cz home page in Czech: the Ústí nad Labem clinic with its address and the switcher to Žatec and Liberec',
      cs: 'Úvodní stránka Pulmonology.cz: ordinace v Ústí nad Labem s adresou a přepínačem na Žatec a Liberec',
      ru: 'Главная страница Pulmonology.cz на чешском: клиника в Усти-над-Лабем с адресом и переключателем на Жатец и Либерец',
    },
  },
  lede: {
    en: 'Website of a pulmonology clinic with three sites, in Ústí nad Labem, Žatec and Liberec. Patients find their clinic, its hours and the examinations it offers, and request an appointment online, in Czech or English.',
    cs: 'Web plicní kliniky se třemi pracovišti v Ústí nad Labem, Žatci a Liberci. Pacient najde své pracoviště, jeho ordinační hodiny a vyšetření, která nabízí, a objedná se online, česky nebo anglicky.',
    ru: 'Сайт пульмонологической клиники с тремя отделениями: в Усти-над-Лабем, Жатеце и Либерце. Пациент находит своё отделение, часы приёма и обследования, которые там делают, и записывается онлайн, на чешском или английском.',
  },
  features: {
    en: [
      'Clinic and contact pages for all three sites: address, opening hours, examinations, parking and a map, plus public transport directions for Ústí and Liberec.',
      'An online appointment request: the patient picks a clinic, a preferred time and how to be contacted. That clinic gets the request by email and the patient gets a confirmation.',
      'A page for each of nine examinations, from spirometry to the sleep study.',
      'News written by the clinic staff in an editor with image upload; the pages update as soon as an article is saved.',
      'An admin view of appointment requests with counts per clinic.',
      'Every page in Czech and English.',
    ],
    cs: [
      'Stránky kliniky a kontaktu pro všechna tři pracoviště: adresa, ordinační hodiny, vyšetření, parkování a mapa, k tomu spojení hromadnou dopravou pro Ústí a Liberec.',
      'Online objednávka: pacient vybere pracoviště, preferovaný čas a způsob, jak ho kontaktovat. Žádost dostane e-mailem dané pracoviště, pacientovi přijde potvrzení.',
      'Stránka pro každé z devíti vyšetření, od spirometrie po spánkovou studii.',
      'Novinky píše personál kliniky v editoru s nahráváním obrázků; stránky se obnoví hned po uložení článku.',
      'Administrace žádostí o objednání s počty podle pracovišť.',
      'Každá stránka česky i anglicky.',
    ],
    ru: [
      'Страницы клиники и контактов для всех трёх отделений: адрес, часы приёма, обследования, парковка и карта, а для Усти и Либерца ещё и как добраться общественным транспортом.',
      'Онлайн-запись: пациент выбирает отделение, удобное время и способ связи. Заявка уходит на почту этого отделения, пациенту приходит подтверждение.',
      'Отдельная страница для каждого из девяти обследований, от спирометрии до исследования сна.',
      'Новости пишет персонал клиники в редакторе с загрузкой картинок; страницы обновляются сразу после сохранения статьи.',
      'Админка с заявками на приём и их числом по отделениям.',
      'Каждая страница на чешском и английском.',
    ],
  },
  technicalNote: {
    en: [
      'The practice had two clinics when the site went live, and in August 2026 Liberec became the third. By then the clinic details were copied into about ten places: the home page, the clinic and contact pages, the phone and hours pop-ups in the header, the footer, the booking form, the admin screens and the confirmation emails.',
      'Moving all of it into one typed list of clinics turned up errors that were already live. An appointment for a third clinic would have gone to the Ústí mailbox, and the confirmation email sent patients to a different street than the website showed.',
      'Now every page, the form, both emails and the structured data for search engines read the same list. The server takes the address stored with an appointment from that list and refuses an unknown clinic. A fourth clinic is one more entry plus its translated texts.',
    ],
    cs: [
      'Když web vznikl, měla praxe dvě pracoviště, a v srpnu 2026 přibyl Liberec jako třetí. Údaje o pracovištích byly tou dobou zkopírované asi na deseti místech: na úvodní stránce, stránkách kliniky a kontaktu, ve vyskakovacích oknech s telefonem a hodinami v hlavičce, v patičce, v objednávkovém formuláři, v administraci a v potvrzovacích e-mailech.',
      'Při přesunu všeho do jednoho typovaného seznamu pracovišť vyšly najevo chyby, které už byly na webu. Objednávka na třetí pracoviště by skončila ve schránce Ústí a potvrzovací e-mail posílal pacienty do jiné ulice, než uváděl web.',
      'Teď ze stejného seznamu čtou všechny stránky, formulář, oba e-maily i strukturovaná data pro vyhledávače. Adresu k objednávce doplní server ze seznamu a neznámé pracoviště odmítne. Čtvrté pracoviště znamená jednu položku navíc a její přeložené texty.',
    ],
    ru: [
      'Когда сайт запустили, у клиники было два отделения, а в августе 2026 года третьим стал Либерец. К тому времени данные отделений были скопированы примерно в десять мест: главная, страницы клиники и контактов, всплывающие окна с телефоном и часами в шапке, подвал, форма записи, админка и письма с подтверждением.',
      'Когда всё это переносили в один типизированный список отделений, нашлись ошибки, которые уже были на сайте. Заявка в третье отделение ушла бы на почту Усти, а письмо с подтверждением отправляло пациентов не на ту улицу, что указана на сайте.',
      'Теперь все страницы, форма, оба письма и структурированные данные для поисковиков читают один и тот же список. Адрес в заявку сервер подставляет из списка, а неизвестное отделение отклоняет. Четвёртое отделение добавляется одной записью и её переводами.',
    ],
  },
  notes: {
    en: [
      'Next.js 16, React 19, TypeScript, Tailwind and Radix UI.',
      'Every page translated with i18next; email through Resend.',
      'Google Maps for the three clinics: Ústí nad Labem, Žatec, Liberec.',
    ],
    cs: [
      'Next.js 16, React 19, TypeScript, Tailwind a Radix UI.',
      'Překlady všech stránek přes i18next, e-maily přes Resend.',
      'Google Maps pro tři pracoviště: Ústí nad Labem, Žatec, Liberec.',
    ],
    ru: [
      'Next.js 16, React 19, TypeScript, Tailwind и Radix UI.',
      'Все страницы переведены через i18next, письма уходят через Resend.',
      'Google Maps для трёх отделений: Усти-над-Лабем, Жатец, Либерец.',
    ],
  },
  layout: {
    kind: 'elevations',
    desktop: {
      src: '/work/pulmo-desk-full.webp',
      width: 1440,
      height: 900,
      alt: {
        en: 'Pulmonology.cz on a wide desktop screen: clinic name, phone, weekday hours and the online booking button over a photo of the consulting room',
        cs: 'Pulmonology.cz na širokém monitoru: název pracoviště, telefon, ordinační dny a tlačítko online objednání přes fotku ordinace',
        ru: 'Pulmonology.cz на широком экране: название отделения, телефон, дни приёма и кнопка онлайн-записи поверх фото кабинета',
      },
    },
    phone: {
      src: '/work/pulmo-mob.webp',
      width: 390,
      height: 844,
      alt: {
        en: 'Pulmonology.cz on a phone: the clinic switcher, the phone number and the online booking button',
        cs: 'Pulmonology.cz na telefonu: přepínač pracovišť, telefonní číslo a tlačítko online objednání',
        ru: 'Pulmonology.cz на телефоне: переключатель отделений, номер телефона и кнопка онлайн-записи',
      },
    },
    detail: [50, 40],
  },
  entity: {
    type: 'WebSite',
    url: 'https://pulmonology.cz',
    creator: 'person',
    inLanguage: ['cs', 'en'],
  },
  meta: {
    title: {
      en: 'Pulmonology.cz: website of a pulmonology clinic',
      cs: 'Pulmonology.cz: web plicní kliniky',
      ru: 'Pulmonology.cz: сайт пульмонологической клиники',
    },
    description: {
      en: 'Website of a pulmonology clinic in Ústí nad Labem, Žatec and Liberec: online appointment requests, opening hours and a map for each site. Built end to end.',
      cs: 'Web plicní kliniky v Ústí nad Labem, Žatci a Liberci: online objednání, ordinační hodiny a mapa každého pracoviště, česky i anglicky.',
      ru: 'Сайт пульмонологической клиники в Усти-над-Лабем, Жатеце и Либерце: онлайн-запись на приём, часы работы и карта каждого отделения.',
    },
    ogAlt: {
      en: 'Pulmonology.cz, website of a pulmonology clinic with three sites',
      cs: 'Pulmonology.cz, web plicní kliniky se třemi pracovišti',
      ru: 'Pulmonology.cz, сайт пульмонологической клиники с тремя отделениями',
    },
  },
  updatedAt: '2026-12-04',
};
