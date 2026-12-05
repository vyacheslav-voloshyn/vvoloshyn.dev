'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

import styles from './Crosshair.module.css';

const FINE_QUERY = '(pointer: fine)';
const PX_MM = 0.2646;
const HOT = 'a, button, input, textarea, [data-sheet]';
const ON = 'xh-on';

function subscribe(onChange: () => void): () => void {
  const media = matchMedia(FINE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** Millimetres with one decimal, zero-padded to three integer digits. */
function mm(px: number): string {
  return (px * PX_MM).toFixed(1).padStart(5, '0');
}

/**
 * A crosshair over the page with a millimetre readout, for a mouse on a fine
 * pointer only. `html.xh-on` hides the system cursor and is set on the first
 * mouse move, so touch and pen input never see it. The elements are moved with
 * transforms from the event handler, not through React state.
 */
export function Crosshair() {
  const fine = useSyncExternalStore(
    subscribe,
    () => matchMedia(FINE_QUERY).matches,
    () => false
  );
  const root = useRef<HTMLDivElement>(null);
  const horizontal = useRef<HTMLSpanElement>(null);
  const vertical = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const read = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const parts = {
      root: root.current,
      horizontal: horizontal.current,
      vertical: vertical.current,
      ring: ring.current,
      read: read.current,
    };
    if (!fine || !parts.root || !parts.horizontal || !parts.vertical || !parts.ring || !parts.read)
      return;
    const { root: box, horizontal: x, vertical: y, ring: dot, read: label } = parts;

    const off = () => html.classList.remove(ON);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return off();
      html.classList.add(ON);
      x.style.transform = `translateY(${e.clientY}px)`;
      y.style.transform = `translateX(${e.clientX}px)`;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>(HOT) : null;
      box.classList.toggle(styles.hot, target !== null);

      const sheet = target?.dataset.sheet;
      label.textContent = `X ${mm(e.clientX)} · Y ${mm(e.clientY)} MM`;
      if (sheet) {
        const to = document.createElement('b');
        to.textContent = `→ ${sheet}`;
        label.append(' ', to);
      }
      let lx = e.clientX + 16;
      let ly = e.clientY + 16;
      if (lx + label.offsetWidth > innerWidth - 8) lx = e.clientX - 16 - label.offsetWidth;
      if (ly + 26 > innerHeight) ly = e.clientY - 34;
      label.style.transform = `translate(${lx}px, ${ly}px)`;
    };
    const leave = (e: MouseEvent) => {
      if (!e.relatedTarget) off();
    };
    document.addEventListener('pointermove', move, { passive: true });
    addEventListener('mouseout', leave);
    return () => {
      document.removeEventListener('pointermove', move);
      removeEventListener('mouseout', leave);
      off();
    };
  }, [fine]);

  if (!fine) return null;
  return (
    <div ref={root} aria-hidden="true" data-xh="" className={styles.xh}>
      <span ref={horizontal} className={styles.x} />
      <span ref={vertical} className={styles.y} />
      <span ref={ring} className={styles.ring}>
        <b />
      </span>
      <div ref={read} data-xh-read="" className={styles.read} />
    </div>
  );
}
