import type { ContactErrorCode, TopicId } from '@/contact/types';
import type { L } from '@/i18n/locales';
import { SHELL } from './ui';

/** The argument shape of `plural()` in `@/i18n/format`. */
type PluralForms = { one?: string; few?: string; many?: string; other: string };

/**
 * Contact section and `/contact` page copy.
 * Placeholders, filled by the component: `counter` {count} {max}; `errors.name_long` and
 * `errors.message_long` {max} (from `LIMITS`); `rateLimited` {minutes}; `failed` {email}.
 */
export const CONTACT = {
  heading: { en: 'Write to me', cs: 'Napište mi', ru: 'Напишите мне' } satisfies L,
  intro: {
    en: 'Pick what your message is about, or just write. It comes straight to me.',
    cs: 'Vyberte, čeho se zpráva týká, nebo prostě pište. Přijde přímo mně.',
    ru: 'Выберите тему сообщения или просто напишите. Оно придёт прямо ко мне.',
  } satisfies L,
  topicsLegend: {
    en: 'What to write about',
    cs: 'O čem psát',
    ru: 'О чём написать',
  } satisfies L,
  topics: {
    websites: {
      title: {
        en: 'Websites and web apps',
        cs: 'Weby a webové aplikace',
        ru: 'Сайты и веб-приложения',
      },
      line: {
        en: 'From the first idea to a site that runs in production.',
        cs: 'Od prvního nápadu po web, který běží v produkci.',
        ru: 'От первой идеи до сайта, который работает в продакшене.',
      },
    },
    booking: {
      title: {
        en: 'Booking and scheduling',
        cs: 'Rezervace a plánování',
        ru: 'Онлайн-запись и расписание',
      },
      line: {
        en: 'Free slots, reminders, calendars and client areas.',
        cs: 'Volné termíny, připomínky, kalendáře a klientské zóny.',
        ru: 'Свободные окна, напоминания, календари и личные кабинеты.',
      },
    },
    dashboards: {
      title: {
        en: 'Dashboards and live data',
        cs: 'Přehledy a živá data',
        ru: 'Дашборды и живые данные',
      },
      line: {
        en: 'Results, statistics, screens that update while you watch.',
        cs: 'Výsledky, statistiky, obrazovky, které se mění před očima.',
        ru: 'Результаты, статистика, экраны, которые обновляются у вас на глазах.',
      },
    },
    sheet: {
      title: {
        en: 'A sheet in this set',
        cs: 'Výkres z této sady',
        ru: 'Лист из этого комплекта',
      },
      line: {
        en: 'How something here was built, or why.',
        cs: 'Jak tu něco vzniklo, nebo proč.',
        ru: 'Как здесь что-то сделано или почему.',
      },
    },
    other: {
      title: { en: 'Anything else', cs: 'Něco jiného', ru: 'Что-то другое' },
      line: {
        en: 'A question, an idea, or hello.',
        cs: 'Otázka, nápad nebo pozdrav.',
        ru: 'Вопрос, идея или привет.',
      },
    },
  } satisfies Record<TopicId, { title: L; line: L }>,
  form: {
    transmittal: {
      en: 'Transmittal',
      cs: 'Průvodní list',
      ru: 'Сопроводительный лист',
    } satisfies L,
    name: { en: 'Name', cs: 'Jméno', ru: 'Имя' } satisfies L,
    email: { en: 'Reply to', cs: 'E-mail pro odpověď', ru: 'Почта для ответа' } satisfies L,
    message: { en: 'Message', cs: 'Zpráva', ru: 'Сообщение' } satisfies L,
    link: { en: 'Link', cs: 'Odkaz', ru: 'Ссылка' } satisfies L,
    linkHint: {
      en: 'optional: your current site or a mockup',
      cs: 'nepovinné: váš současný web nebo návrh',
      ru: 'необязательно: ваш текущий сайт или макет',
    } satisfies L,
    /** Label of the honeypot field, hidden from people. */
    honeypot: { en: 'Leave empty', cs: 'Nechte prázdné', ru: 'Оставьте пустым' } satisfies L,
    counter: { en: '{count} / {max}', cs: '{count} / {max}', ru: '{count} / {max}' } satisfies L,
    submit: { en: 'Send message', cs: 'Odeslat zprávu', ru: 'Отправить сообщение' } satisfies L,
    sending: { en: 'Sending', cs: 'Odesílá se', ru: 'Отправка' } satisfies L,
    hint: {
      en: 'Cmd Enter or Ctrl Enter sends.',
      cs: 'Odeslat můžete i zkratkou Cmd Enter nebo Ctrl Enter.',
      ru: 'Отправить можно и сочетанием Cmd Enter или Ctrl Enter.',
    } satisfies L,
  },
  /** Live title block under the form. */
  summary: {
    from: { en: 'From', cs: 'Od', ru: 'От' } satisfies L,
    topic: { en: 'Topic', cs: 'Téma', ru: 'Тема' } satisfies L,
    notChosen: { en: 'Not chosen', cs: 'Nevybráno', ru: 'Не выбрана' } satisfies L,
    length: { en: 'Length', cs: 'Délka', ru: 'Длина' } satisfies L,
    /** Unit after the character count, picked with `plural()`. */
    chars: {
      en: { one: 'char', other: 'chars' },
      cs: { one: 'znak', few: 'znaky', other: 'znaků' },
      ru: { one: 'символ', few: 'символа', many: 'символов', other: 'символа' },
    } satisfies L<PluralForms>,
    replyIn: { en: 'Reply in', cs: 'Jazyk odpovědi', ru: 'Язык ответа' } satisfies L,
  },
  /** Title block beside the topics: photo, address, profiles. */
  titleBlock: {
    drawnBy: { en: 'Drawn by', cs: 'Kreslil', ru: 'Разработал' } satisfies L,
    replyTo: { en: 'Reply to', cs: 'Pište na', ru: 'Пишите на' } satisfies L,
    profiles: { en: 'Profiles', cs: 'Profily', ru: 'Профили' } satisfies L,
  },
  errors: {
    name_required: {
      en: 'Add your name, so I know who is writing.',
      cs: 'Doplňte jméno, ať vím, kdo píše.',
      ru: 'Укажите имя, чтобы я знал, кто пишет.',
    },
    name_long: {
      en: 'The name can be at most {max} characters long.',
      cs: 'Jméno může mít nejvýš {max} znaků.',
      ru: 'Имя может быть не длиннее {max} символов.',
    },
    email_required: {
      en: 'Add an address I can reply to.',
      cs: 'Doplňte adresu, na kterou vám můžu odpovědět.',
      ru: 'Укажите адрес, на который я смогу ответить.',
    },
    email_invalid: {
      en: 'This address looks incomplete. Check the part after @.',
      cs: 'Adresa vypadá neúplně. Zkontrolujte část za @.',
      ru: 'Адрес выглядит неполным. Проверьте часть после @.',
    },
    message_short: {
      en: 'Write at least a sentence.',
      cs: 'Napište aspoň jednu větu.',
      ru: 'Напишите хотя бы одно предложение.',
    },
    message_long: {
      en: 'The message can be at most {max} characters long.',
      cs: 'Zpráva může mít nejvýš {max} znaků.',
      ru: 'Сообщение может быть не длиннее {max} символов.',
    },
    link_invalid: {
      en: 'Check the link. It should start with http:// or https://.',
      cs: 'Zkontrolujte odkaz. Měl by začínat http:// nebo https://.',
      ru: 'Проверьте ссылку. Она должна начинаться с http:// или https://.',
    },
  } satisfies Record<ContactErrorCode, L>,
  rateLimited: {
    en: 'Too many messages from this address. Try again in {minutes} min.',
    cs: 'Z této adresy přišlo příliš mnoho zpráv. Zkuste to znovu za {minutes} min.',
    ru: 'С этого адреса пришло слишком много сообщений. Попробуйте снова через {minutes} мин.',
  } satisfies L,
  failed: {
    en: 'The message was not sent. Write to {email} instead.',
    cs: 'Zprávu se nepodařilo odeslat. Napište mi přímo na {email}.',
    ru: 'Сообщение не отправилось. Напишите мне на {email}.',
  } satisfies L,
  stamp: {
    received: { en: 'Received', cs: 'Přijato', ru: 'Получено' } satisfies L,
    again: { en: 'Write another', cs: 'Napsat další', ru: 'Написать ещё' } satisfies L,
  },
  meta: {
    title: SHELL.contact,
    description: {
      en: 'Vyacheslav Voloshyn, fullstack developer in Prague. Write to me about a website or web app, online booking, live data, or a project on this site.',
      cs: 'Vyacheslav Voloshyn, fullstack vývojář v Praze. Napište mi o webu nebo webové aplikaci, online rezervacích, živých datech nebo o projektu z tohoto webu.',
      ru: 'Вячеслав Волошин, fullstack-разработчик в Праге. Напишите мне о сайте или веб-приложении, онлайн-записи, живых данных или о проекте с этого сайта.',
    } satisfies L,
  },
};
