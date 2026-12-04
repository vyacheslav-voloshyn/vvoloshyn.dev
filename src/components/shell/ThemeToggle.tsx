'use client';

import { useSyncExternalStore } from 'react';

import { THEME } from '@/content/ui';
import type { Locale } from '@/i18n/locales';

const STORAGE_KEY = 'vv-theme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function isDark(): boolean {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : matchMedia(DARK_QUERY).matches;
}

function subscribe(onChange: () => void): () => void {
  const media = matchMedia(DARK_QUERY);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  media.addEventListener('change', onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener('change', onChange);
  };
}

export function ThemeToggle({ locale }: { locale: Locale }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  function toggle() {
    const next = isDark() ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }

  // The emphasis follows the theme through CSS alone, so it is right before hydration.
  const FILM =
    'font-semibold text-ink underline decoration-pencil underline-offset-[3px] dark:font-normal dark:text-ink-2 dark:no-underline';
  const CYANOTYPE =
    'text-ink-2 decoration-pencil underline-offset-[3px] dark:font-semibold dark:text-ink dark:underline';

  return (
    <button
      id="theme"
      type="button"
      aria-pressed={dark}
      aria-label={THEME.label[locale]}
      onClick={toggle}
      className="border-hair text-ink hover:border-ink flex cursor-pointer items-center gap-1.5 border bg-transparent px-2.5 py-2 font-mono text-xs/none"
    >
      <span className={FILM}>{THEME.film[locale]}</span>/
      <span className={CYANOTYPE}>{THEME.cyanotype[locale]}</span>
    </button>
  );
}
