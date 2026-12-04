import type { Sheet } from '@/content/types';

export const prusaConnect: Sheet = {
  no: 'A-01.4',
  slug: 'prusa-connect',
  tpl: 'list',
  title: { en: 'Prusa Connect', cs: 'Prusa Connect', ru: 'Prusa Connect' },
  kind: { en: 'Printer cloud', cs: 'Cloud pro tiskárny', ru: 'Облако для принтеров' },
  context: { en: 'Prusa Research', cs: 'Prusa Research', ru: 'Prusa Research' },
  role: {
    en: 'Fullstack · idea to implementation',
    cs: 'Fullstack · od nápadu po implementaci',
    ru: 'Fullstack · от идеи до реализации',
  },
  registerStack: {
    en: 'Cloud · API · Web app',
    cs: 'Cloud · API · Webová aplikace',
    ru: 'Облако · API · Веб-приложение',
  },
  stack: null,
  live: { href: 'https://connect.prusa3d.com', label: 'connect.prusa3d.com' },
  status: { kind: 'production' },
  period: { from: '2025-06', to: null },
  hero: {
    src: '/work/connect-printers.webp',
    width: 1200,
    height: 750,
    alt: {
      en: 'Printer list in Prusa Connect: state, printer type, material, nozzle and firmware of each printer, with printer names blurred',
      cs: 'Seznam tiskáren v Prusa Connect: stav, typ tiskárny, materiál, tryska a firmware každé tiskárny, názvy tiskáren jsou rozmazané',
      ru: 'Список принтеров в Prusa Connect: статус, модель, материал, сопло и прошивка каждого принтера, названия принтеров размыты',
    },
  },
  lede: {
    en: 'Cloud service for Prusa 3D printers: the printer list with live status, files, materials and remote printing.',
    cs: 'Cloudová služba pro 3D tiskárny Prusa: seznam tiskáren s aktuálním stavem, soubory, materiály a tisk na dálku.',
    ru: 'Облачный сервис для 3D-принтеров Prusa: список принтеров с текущим статусом, файлы, материалы и удалённая печать.',
  },
  features: {
    en: [
      'A list of all your printers with the state of each one, filters by state and printer group, and sorting by state, name, type or location.',
      'Remote printing: you upload a G-code file by drag and drop or straight from PrusaSlicer and start it on a printer.',
      'A file manager for the cloud storage, shared by every printer of a team.',
      'Teams with access rights for each member, so a school class can check printer status without controlling the printers.',
      "Camera snapshots of a running print on the printer's page.",
      'The material loaded in each printer, shown in the list next to the nozzle and the firmware version.',
    ],
    cs: [
      'Seznam všech tiskáren se stavem každé z nich, filtry podle stavu a skupiny tiskáren a řazení podle stavu, názvu, typu nebo umístění.',
      'Tisk na dálku: G-code nahrajete přetažením nebo přímo z PrusaSliceru a spustíte ho na tiskárně.',
      'Správce souborů pro cloudové úložiště, které sdílejí všechny tiskárny týmu.',
      'Týmy s oprávněními pro každého člena, takže školní třída vidí stav tiskáren, ale neovládá je.',
      'Snímky z kamery na stránce tiskárny, aby bylo vidět, jak tisk probíhá.',
      'Materiál zavedený v každé tiskárně, v seznamu vedle trysky a verze firmwaru.',
    ],
    ru: [
      'Список всех принтеров со статусом каждого, фильтры по статусу и группе принтеров, сортировка по статусу, названию, модели или расположению.',
      'Удалённая печать: G-code загружается перетаскиванием или прямо из PrusaSlicer и запускается на принтере.',
      'Файловый менеджер облачного хранилища, общего для всех принтеров команды.',
      'Команды с правами доступа для каждого участника: школьный класс видит статус принтеров, но не управляет ими.',
      'Снимки с камеры на странице принтера, чтобы видеть, как идёт печать.',
      'Материал, заправленный в каждый принтер, в списке рядом с соплом и версией прошивки.',
    ],
  },
  technicalNote: {
    en: [
      "A print file can sit in the team's cloud storage or on the USB drive inside the printer, and the web app prints from both.",
      "When a file arrives, the user decides what happens to it: the print starts at once, the file waits in the printer's queue, or it stays in storage for later.",
    ],
    cs: [
      'Tiskový soubor může ležet v cloudovém úložišti týmu nebo na USB disku v tiskárně a webová aplikace tiskne z obou míst.',
      'Když soubor dorazí, uživatel rozhodne, co s ním: tisk začne hned, soubor počká ve frontě tiskárny, nebo zůstane v úložišti na později.',
    ],
    ru: [
      'Файл для печати лежит либо в облачном хранилище команды, либо на USB-накопителе в принтере, и веб-приложение печатает из обоих мест.',
      'Когда файл загружен, пользователь выбирает, что с ним делать: начать печать сразу, поставить в очередь принтера или оставить в хранилище на потом.',
    ],
  },
  notes: {
    en: [
      'Work inside the Prusa Connect team at Prusa Research, from idea to implementation.',
      'Printer and user names are blurred on these screens.',
    ],
    cs: [
      'Práce v týmu Prusa Connect v Prusa Research, od nápadu po implementaci.',
      'Názvy tiskáren a jména uživatelů jsou na snímcích rozmazané.',
    ],
    ru: [
      'Работа в команде Prusa Connect в Prusa Research, от идеи до реализации.',
      'Названия принтеров и имена пользователей на скриншотах размыты.',
    ],
  },
  layout: {
    kind: 'exploded',
    layers: {
      data: {
        parts: { en: 'Data', cs: 'Data', ru: 'Данные' },
        does: {
          en: 'Printer state, print jobs, files and print history.',
          cs: 'Stav tiskáren, tiskové úlohy, soubory a historie tisku.',
          ru: 'Статус принтеров, задания печати, файлы и история печати.',
        },
      },
      api: {
        parts: { en: 'API', cs: 'API', ru: 'API' },
        does: {
          en: 'Talks to the printers and to the web app.',
          cs: 'Komunikuje s tiskárnami a s webovou aplikací.',
          ru: 'Связывает принтеры с веб-приложением.',
        },
      },
      interface: {
        parts: { en: 'Web app', cs: 'Webová aplikace', ru: 'Веб-приложение' },
        does: {
          en: 'Printer list, printer detail, files, remote printing.',
          cs: 'Seznam tiskáren, detail tiskárny, soubory, tisk na dálku.',
          ru: 'Список принтеров, карточка принтера, файлы, удалённая печать.',
        },
      },
      production: {
        parts: { en: 'Production', cs: 'Provoz', ru: 'Продакшен' },
        does: {
          en: 'connect.prusa3d.com, a public service for owners of Prusa printers.',
          cs: 'connect.prusa3d.com, veřejná služba pro majitele tiskáren Prusa.',
          ru: 'connect.prusa3d.com, публичный сервис для владельцев принтеров Prusa.',
        },
      },
    },
  },
  entity: {
    type: 'WebApplication',
    url: 'https://connect.prusa3d.com',
    creator: 'prusa',
    applicationCategory: 'UtilitiesApplication',
  },
  meta: {
    title: {
      en: 'Prusa Connect: cloud for Prusa 3D printers',
      cs: 'Prusa Connect: cloud pro 3D tiskárny Prusa',
      ru: 'Prusa Connect: облако для 3D-принтеров Prusa',
    },
    description: {
      en: 'Prusa Connect, the cloud service for Prusa 3D printers: live printer status, files, materials and remote printing. Fullstack work at Prusa Research.',
      cs: 'Prusa Connect, cloudová služba pro 3D tiskárny Prusa: živý stav tiskáren, soubory, materiály a tisk na dálku. Fullstack vývoj v Prusa Research.',
      ru: 'Prusa Connect, облачный сервис для 3D-принтеров Prusa: статус принтеров в реальном времени, файлы, материалы и удалённая печать. Fullstack в Prusa Research.',
    },
    ogAlt: {
      en: 'Printer list in Prusa Connect with the state and material of each printer',
      cs: 'Seznam tiskáren v Prusa Connect se stavem a materiálem každé tiskárny',
      ru: 'Список принтеров в Prusa Connect со статусом и материалом каждого принтера',
    },
  },
  updatedAt: '2026-12-04',
};
