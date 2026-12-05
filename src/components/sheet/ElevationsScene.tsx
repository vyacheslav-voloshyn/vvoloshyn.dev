'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { clamp01 } from '@/components/shell/measure';

import styles from './Elevations.module.css';

const KEY_STEP = 0.02;
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

/**
 * Owns the elevations section. Sizes, marker and loupe are CSS functions of
 * --dx and --dy, so the markup is a finished drawing without script. This
 * component moves detail C and keeps the scale in the captions current. Touch
 * places it on tap only: a drag stays a page scroll, with no touch-action lock.
 */
export function ElevationsScene({
  detail,
  children,
}: {
  detail: readonly [number, number];
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = root.current;
    const view = section?.querySelector<HTMLElement>('[data-view="a"]');
    if (!section || !view) return;
    const at = { x: detail[0] / 100, y: detail[1] / 100 };
    const place = (x: number, y: number) => {
      at.x = clamp01(x);
      at.y = clamp01(y);
      section.style.setProperty('--dx', String(at.x));
      section.style.setProperty('--dy', String(at.y));
    };
    const fromPointer = (e: PointerEvent) => {
      const r = view.getBoundingClientRect();
      place((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') fromPointer(e);
    };
    const onKey = (e: KeyboardEvent) => {
      const step = ARROWS[e.key];
      if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      place(at.x + step[0], at.y + step[1]);
    };
    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerup', fromPointer);
    view.addEventListener('keydown', onKey);

    const boxes = [...section.querySelectorAll<HTMLElement>('[data-ev="box"]')];
    const format = new Intl.NumberFormat(document.documentElement.lang, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const update = () => {
      for (const box of boxes) {
        const scale = Number(box.dataset.w) / box.getBoundingClientRect().width;
        const out = box.closest('figure')?.querySelector<HTMLElement>('[data-ev="scale"]');
        if (out && Number.isFinite(scale))
          out.textContent = ` · ${out.dataset.label} 1 : ${format.format(scale)}`;
      }
    };
    update();
    const observer = new ResizeObserver(update);
    boxes.forEach((box) => observer.observe(box));
    return () => {
      view.removeEventListener('pointermove', onMove);
      view.removeEventListener('pointerup', fromPointer);
      view.removeEventListener('keydown', onKey);
      observer.disconnect();
    };
  }, [detail]);

  return (
    <section
      ref={root}
      className={styles.ev}
      aria-labelledby="layout"
      style={{ '--dx': detail[0] / 100, '--dy': detail[1] / 100 } as CSSProperties}
    >
      {children}
    </section>
  );
}
