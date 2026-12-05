import type { Sheet } from '@/content/types';

export const beFitPrg: Sheet = {
  no: 'A-01.1',
  slug: 'be-fit-prg',
  tpl: 'site',
  title: { en: 'be-fit-prg.cz', cs: 'be-fit-prg.cz', ru: 'be-fit-prg.cz' },
  kind: { en: 'Booking', cs: 'Rezervace', ru: 'Онлайн-запись' },
  context: {
    en: 'Personal trainer, Prague',
    cs: 'Osobní trenérka, Praha',
    ru: 'Персональный тренер, Прага',
  },
  role: { en: 'Idea to production', cs: 'Od nápadu po provoz', ru: 'От идеи до продакшена' },
  registerStack: 'TanStack Start · Drizzle · Neon',
  stack: [
    'TanStack Start',
    'React 19',
    'TypeScript',
    'Vite',
    'Neon Postgres',
    'Drizzle',
    'Better Auth',
    'Tailwind 4',
    'Radix',
    'Resend',
    'Telegram Bot API',
    'Vitest',
    'Playwright',
    'Vercel',
  ],
  live: { href: 'https://be-fit-prg.cz/ru', label: 'be-fit-prg.cz' },
  status: { kind: 'production' },
  period: { from: '2026-03', to: null },
  hero: {
    src: '/work/befit-desk.webp',
    width: 1200,
    height: 750,
    alt: {
      en: 'be-fit-prg.cz home page in Russian on a desktop: the free first lesson offer, the trainer in the gym and the booking button',
      cs: 'Úvodní stránka be-fit-prg.cz v ruštině na počítači: nabídka první lekce zdarma, trenérka v posilovně a tlačítko rezervace',
      ru: 'Главная страница be-fit-prg.cz на русском, десктоп: первая тренировка бесплатно, тренер в зале и кнопка записи',
    },
  },
  lede: {
    en: 'Booking for a personal trainer in Prague, in Russian and Czech. A client books a lesson without registering, sees how many lessons she has left and gets a reminder the day before. The trainer keeps her hours, payments and lesson notes in the same app.',
    cs: 'Rezervační systém osobní trenérky v Praze, česky a rusky. Klientka si zarezervuje lekci bez registrace, vidí, kolik lekcí jí zbývá, a den předem dostane připomínku. Trenérka v téže aplikaci spravuje pracovní dobu, platby a záznamy z lekcí.',
    ru: 'Онлайн-запись к персональному тренеру в Праге, на русском и чешском. Клиентка записывается без регистрации, видит, сколько занятий у неё осталось, и накануне получает напоминание. Тренер ведёт в том же приложении рабочие часы, оплаты и журнал занятий.',
  },
  features: {
    en: [
      'Booking in two steps: first the day, where days with free time are marked, then the hour. A name and an email are enough.',
      'A client area with the next lesson, the lessons left on her balance and when they run out.',
      'Moving a lesson herself into a free slot, or cancelling it, up to the deadline the trainer sets.',
      'A reminder the day before in Telegram, or by email if she has not connected the bot. Each booking confirmation links or attaches a calendar file.',
      "The trainer's side: working hours, days off and holidays, requests for lesson packages, payments and a log of each lesson with exercises, sets and weights.",
    ],
    cs: [
      'Rezervace ve dvou krocích: nejdřív den (dny s volným časem jsou označené), pak hodina. Stačí jméno a e-mail.',
      'Klientská zóna s nejbližší lekcí, zůstatkem lekcí a tím, na jak dlouho vystačí.',
      'Klientka si lekci sama přesune na skutečně volný čas nebo ji zruší, obojí do lhůty, kterou nastaví trenérka.',
      'Připomínka den předem v Telegramu, a pokud bota nepřipojila, e-mailem. Potvrzení každé rezervace obsahuje odkaz na soubor do kalendáře nebo ho má v příloze.',
      'Část pro trenérku: pracovní doba, volné dny a dovolená, žádosti o balíčky lekcí, platby a záznam každé lekce s cviky, sériemi a váhami.',
    ],
    ru: [
      'Запись в два шага: сначала день (дни со свободным временем отмечены), потом час. Хватает имени и почты.',
      'Личный кабинет: ближайшее занятие, остаток занятий на балансе и до какого числа его хватит.',
      'Клиентка сама переносит занятие на действительно свободное время или отменяет его, но не позже срока, который задаёт тренер.',
      'Напоминание накануне в Telegram, а если бот не подключён, на почту. В подтверждении каждой записи есть файл для календаря, ссылкой или вложением.',
      'Раздел тренера: рабочие часы, выходные и отпуск, заявки на пакеты занятий, оплаты и журнал каждого занятия с упражнениями, подходами и весами.',
    ],
  },
  technicalNote: {
    en: [
      'No one sends the reminder the day before a lesson by hand, so a scheduled job sends it. A weekly lesson is stored as a rule, with no row of its own to mark as reminded. The job first turns the next 26 hours of the schedule into real lessons and only then looks for the ones still owed a reminder.',
      'The job is called every hour, and Vercel also runs it once every evening as a fallback. It takes every lesson that starts between one and 26 hours from now, so the evening run alone still reaches the last lesson of the next day, even if it starts up to an hour late, and in winter it runs an hour earlier by Prague time. A lesson one run misses is still inside the window at the next. From 22:00 to 06:00 Prague time the job sends nothing.',
      'No lesson gets a second reminder, even when two runs overlap. A single database update marks the due lessons as reminded and returns only the rows it changed, and messages go out only for those rows. The mark is written before the message: a lost message costs one reminder, while a lost mark would send every reminder again.',
      'The message goes to Telegram when the client has connected the bot and by email otherwise. Booking confirmations link or attach a calendar file written by hand to the iCalendar standard. The standard limits a line to 75 bytes, and Cyrillic and accented Czech letters take more than one byte, so long lines are folded without splitting a letter.',
    ],
    cs: [
      'Připomínku den před lekcí nemá kdo poslat, a tak ji posílá naplánovaná úloha. Pravidelná týdenní lekce je uložená jako pravidlo a nemá vlastní řádek, který by šlo označit jako připomenutý. Úloha proto nejdřív převede rozvrh na příštích 26 hodin na skutečné lekce a teprve potom hledá ty, kterým připomínka ještě nepřišla.',
      'Úlohu volá plánovač každou hodinu a Vercel ji navíc jako zálohu spouští každý večer. Bere každou lekci, která začíná za jednu až 26 hodin, takže i samotný večerní běh dosáhne na poslední lekci následujícího dne, i když začne až o hodinu později a v zimě podle pražského času o hodinu dřív. Lekce, kterou jeden běh mine, je při dalším běhu stále v okně. Mezi 22:00 a 6:00 pražského času úloha nic neposílá.',
      'Žádná lekce nedostane připomínku dvakrát, ani když se dva běhy překryjí. Jediný zápis do databáze označí lekce jako připomenuté a vrátí jen řádky, které opravdu změnil, a zprávy odejdou jen pro ně. Značka se zapisuje před odesláním zprávy: ztracená zpráva stojí jednu připomínku, ztracená značka by poslala všechny znovu.',
      'Pokud klientka připojila bota, zpráva jde do Telegramu, jinak e-mailem. Potvrzení rezervace odkazuje na soubor do kalendáře nebo ho přikládá; soubor generuje vlastní kód přímo podle standardu iCalendar. Jeho limit 75 znaků na řádek se počítá v bajtech a azbuka i česká písmena s diakritikou zabírají víc než jeden bajt, takže se dlouhé řádky zalamují tak, aby se žádné písmeno nerozdělilo.',
    ],
    ru: [
      'Напоминание накануне занятия некому отправить, поэтому его отправляет задача по расписанию. Еженедельное занятие хранится как правило, и у него нет своей строки в базе, где можно отметить, что напоминание отправлено. Задача сначала превращает расписание на ближайшие 26 часов в настоящие занятия и только потом ищет те, которым напоминание ещё положено.',
      'Задачу каждый час вызывает планировщик, а Vercel в качестве запасного варианта запускает её каждый вечер. Она берёт каждое занятие, до начала которого от одного до 26 часов, поэтому и одного вечернего запуска хватает, чтобы захватить последнее занятие следующего дня, даже если он опоздает почти на час, а зимой по пражскому времени начнётся на час раньше. Занятие, которое один запуск пропустил, при следующем всё ещё в окне. С 22:00 до 06:00 по пражскому времени задача ничего не отправляет.',
      'Ни одно занятие не получит напоминание дважды, даже если два запуска пересеклись по времени. Одно обновление в базе ставит занятиям отметку о напоминании и возвращает только те строки, которые действительно изменило; сообщения уходят только по ним. Отметка ставится до отправки: если потеряется сообщение, пропадёт одно напоминание, а если потеряется отметка, все напоминания уйдут заново.',
      'Если клиентка подключила бота, сообщение приходит в Telegram, иначе на почту. В подтверждении записи есть ссылка на файл календаря или сам файл, собранный вручную по стандарту iCalendar. Его ограничение в 75 символов на строку считается в байтах, а кириллица и чешские буквы с диакритикой занимают больше одного байта, поэтому длинные строки переносятся так, чтобы не разрезать букву.',
    ],
  },
  notes: {
    en: [
      'Russian and Czech in every text; a missing translation fails the build.',
      'Clients see their remaining lessons in their own area.',
      'Every booking confirmation comes with a calendar file; a reminder follows the day before.',
      'Tested with Vitest and Playwright.',
    ],
    cs: [
      'Každý text česky i rusky; s chybějícím překladem sestavení selže.',
      'Klientka vidí zbývající lekce ve své zóně.',
      'Ke každému potvrzení rezervace patří soubor do kalendáře, den předem přijde připomínka.',
      'Testováno ve Vitestu a Playwrightu.',
    ],
    ru: [
      'Каждый текст на русском и чешском; без перевода сборка не проходит.',
      'Остаток занятий клиентка видит в личном кабинете.',
      'К каждому подтверждению записи прилагается файл для календаря, накануне приходит напоминание.',
      'Тесты на Vitest и Playwright.',
    ],
  },
  layout: {
    kind: 'exploded',
    layers: {
      data: {
        parts: 'Neon Postgres · Drizzle',
        does: {
          en: 'Clients, lessons, the lesson balance and payments.',
          cs: 'Klientky, lekce, zůstatek lekcí a platby.',
          ru: 'Клиентки, занятия, баланс занятий и оплаты.',
        },
      },
      api: {
        parts: 'TanStack Start server functions · Better Auth',
        does: {
          en: 'Free time, booking, moving and cancelling, sign-in.',
          cs: 'Volné termíny, rezervace, přesun a zrušení, přihlášení.',
          ru: 'Свободное время, запись, перенос и отмена, вход.',
        },
      },
      interface: {
        parts: 'React 19 · Tailwind 4 · Radix',
        does: {
          en: "The booking calendar, the client area and the trainer's screens, in Russian and Czech.",
          cs: 'Rezervační kalendář, klientská zóna a obrazovky trenérky, česky a rusky.',
          ru: 'Календарь записи, личный кабинет и экраны тренера, на русском и чешском.',
        },
      },
      production: {
        parts: 'Vercel · Resend · Telegram Bot API',
        does: {
          en: 'Reminders, calendar files and emails go out on their own.',
          cs: 'Připomínky, soubory do kalendáře a e-maily odcházejí samy.',
          ru: 'Напоминания, файлы календаря и письма уходят сами.',
        },
      },
    },
  },
  entity: {
    type: 'WebApplication',
    url: 'https://be-fit-prg.cz',
    creator: 'person',
    inLanguage: ['ru', 'cs'],
    applicationCategory: 'BusinessApplication',
  },
  meta: {
    title: {
      en: 'be-fit-prg.cz: booking for a personal trainer',
      cs: 'be-fit-prg.cz: rezervace k osobní trenérce',
      ru: 'be-fit-prg.cz: запись к персональному тренеру',
    },
    description: {
      en: 'Booking site for a personal trainer in Prague: free-slot picker, client area with lesson balance, Telegram reminders and calendar invites.',
      cs: 'Rezervační web osobní trenérky v Praze: výběr volných termínů, klientská zóna se zůstatkem lekcí, připomínky v Telegramu a pozvánky do kalendáře.',
      ru: 'Сайт записи к персональному тренеру в Праге: выбор свободного времени, личный кабинет с балансом занятий, напоминания в Telegram и приглашения в календарь.',
    },
    ogAlt: {
      en: 'Sheet A-01.1: be-fit-prg.cz, booking for a personal trainer',
      cs: 'Výkres A-01.1: be-fit-prg.cz, rezervace k osobní trenérce',
      ru: 'Лист A-01.1: be-fit-prg.cz, запись к персональному тренеру',
    },
  },
  updatedAt: '2026-12-04',
};
