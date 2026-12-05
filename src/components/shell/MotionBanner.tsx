'use client';

import { SHELL } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

import { forceMotion } from './MotionProvider';

/** Server-rendered and hidden; the `still` condition in CSS shows it, so nothing is inserted after load. */
export function MotionBanner({ locale }: { locale: Locale }) {
  return (
    <aside
      aria-label={SHELL.motionLabel[locale]}
      className="border-pencil bg-sheet still:block hidden border-b-2 [@media(scripting:none)]:hidden"
    >
      <div className="wrap gut flex flex-wrap items-center gap-x-[18px] gap-y-2.5 py-3">
        <p className="min-w-0 flex-[1_1_320px] text-[15px]">{SHELL.motion[locale]}</p>
        <button
          type="button"
          onClick={forceMotion}
          className="bg-ink text-ground hover:bg-pencil-ink hover:text-on-pencil mono cursor-pointer border-0 px-3.5 py-[11px] text-[11px]/none font-semibold tracking-[.07em] uppercase transition-colors duration-200"
        >
          {SHELL.motionForce[locale]}
        </button>
      </div>
    </aside>
  );
}
