'use client';

import { frame, useMotionValueEvent, useScroll } from 'motion/react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { useStill } from '@/components/shell/MotionProvider';

import styles from './Exploded.module.css';

/** Millimetres per CSS pixel. */
const PX_MM = 0.2646;
const SIN_TILT = Math.sin((58 * Math.PI) / 180);
/** Smallest distance between two label anchors, in px. */
const LABEL_STEP = 92;
/** Air between two labels that would otherwise touch, in px. */
const LABEL_GAP = 12;
/** Clear space kept between the last label and the bottom of the scene, in px. */
const EDGE = 8;
/** Top offset of the head in the diagram arrangement, in px (Exploded.module.css). */
const HEAD_TOP = 28;
const NARROW = 760;

/** The scroll scene needs room for the label column: phones always, wide screens when tall enough. Keep in step with Exploded.module.css. */
const SCENE_QUERY = '(max-width: 760px), (min-height: 600px)';

function subscribeScene(onChange: () => void): () => void {
  const media = matchMedia(SCENE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const noSubscription = () => () => {};
/** False in the server HTML and while hydrating, true after. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  );
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Owns the exploded section. Without script, or with reduced motion, the layers
 * stay apart (--k is 1). When motion is allowed the section is a scroll scene:
 * the layers close up above it and open as it passes. Every layout pass is one
 * animation frame after a scroll or a resize.
 */
export function ExplodedScene({ gapLabel, children }: { gapLabel: string; children: ReactNode }) {
  const still = useStill();
  const hydrated = useHydrated();
  const roomy = useSyncExternalStore(
    subscribeScene,
    () => matchMedia(SCENE_QUERY).matches,
    () => false
  );
  const [fits, setFits] = useState(true);
  const scrolling = hydrated && !still && roomy && fits;
  const root = useRef<HTMLElement>(null);
  const pending = useRef(0);
  // Set on mount and on resize: the fit is decided then, never per frame.
  const check = useRef(true);
  const { scrollY } = useScroll();

  const layout = useCallback(() => {
    const el = root.current;
    if (!el) return;
    const inner = el.querySelector<HTMLElement>(`.${styles.in}`);
    const scene = el.querySelector<HTMLElement>('[data-xv="scene"]');
    const readout = el.querySelector<HTMLElement>('[data-xv="readout"]');
    if (!inner || !scene || !readout) return;

    let p = 1;
    if (scrolling) {
      const hdr =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0;
      const rect = el.getBoundingClientRect();
      // The inner is the viewport less the header, unless its content is taller.
      const span = rect.height - Math.max(innerHeight - hdr, inner.offsetHeight);
      p = span <= 0 ? 1 : clamp01((hdr - rect.top) / span);
    }
    scene.style.setProperty('--k', (1 - (1 - p) ** 3).toFixed(4));

    const plates = el.querySelectorAll<HTMLElement>('[data-xv="plate"]');
    const gap = plates[1].getBoundingClientRect().top - plates[2].getBoundingClientRect().top;
    const mm = (Math.max(0, gap) * PX_MM) / SIN_TILT;
    readout.textContent = gapLabel.replace('{mm}', mm.toFixed(1));

    if (innerWidth <= NARROW) return;
    const lead = el.querySelector<SVGSVGElement>('[data-xv="lead"]');
    const roledim = el.querySelector<HTMLElement>('[data-xv="roledim"]');
    if (!lead || !roledim) return;
    const box = inner.getBoundingClientRect();
    const u = box.width / 100;
    lead.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const anchors: { ax: number; ay: number; ly: number; label: HTMLElement | null }[] = [];
    let prev: { ly: number; height: number } | null = null;
    let minTop = Infinity;
    let maxBottom = -Infinity;
    let minLeft = Infinity;
    for (let i = 3; i >= 0; i--) {
      const pr = plates[i].getBoundingClientRect();
      const ay = pr.top - box.top + pr.height * 0.5;
      const label = el.querySelector<HTMLElement>(`[data-l="${i}"]`);
      const height = label?.offsetHeight ?? 0;
      // A label centres on its anchor row; it never sits closer to the one above than its own height.
      const ly: number = prev
        ? Math.max(ay, prev.ly + Math.max(LABEL_STEP, (prev.height + height) / 2 + LABEL_GAP))
        : ay;
      prev = { ly, height };
      anchors.push({ ax: pr.right - box.left - 0.6 * u, ay, ly, label });
      minTop = Math.min(minTop, pr.top - box.top);
      maxBottom = Math.max(maxBottom, pr.bottom - box.top);
      minLeft = Math.min(minLeft, pr.left - box.left);
    }
    const last = anchors[anchors.length - 1];
    if (check.current) {
      check.current = false;
      const head = el.querySelector<HTMLElement>('[data-xv="head"]');
      const hdr =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0;
      const avail = innerHeight - hdr;
      const first = anchors[0];
      const column =
        last.ly +
        (last.label?.offsetHeight ?? 0) / 2 -
        (first.ly - (first.label?.offsetHeight ?? 0) / 2);
      // The scroll scene's inner is the viewport less the header; it clips what does not fit.
      setFits(column + 2 * EDGE <= avail && (head?.offsetHeight ?? 0) + HEAD_TOP + EDGE <= avail);
    }
    // Long labels push the last one past the scene; slide the whole column up instead of clipping it.
    const lastHeight = last.label?.offsetHeight ?? 0;
    const lift = Math.max(0, last.ly + lastHeight / 2 - (box.height - EDGE));
    const lx = 75 * u;
    let out = '';
    anchors.forEach(({ ax, ay, ly: row, label }, n) => {
      const ly = row - lift;
      if (label) label.style.top = `${ly}px`;
      const mark = n === 0 ? ' data-p' : '';
      out +=
        `<path${mark} d="M${ax} ${ay} L${lx - 3 * u} ${ly - 22} H${lx - 0.8 * u}"/>` +
        `<circle${mark} cx="${ax}" cy="${ay}" r="3"/>`;
    });
    lead.innerHTML = out;
    roledim.style.left = `${minLeft - 4 * u}px`;
    roledim.style.top = `${minTop}px`;
    roledim.style.height = `${maxBottom - minTop}px`;
  }, [scrolling, gapLabel]);

  const queue = useCallback(() => {
    if (pending.current) return;
    pending.current = requestAnimationFrame(() => {
      pending.current = 0;
      layout();
    });
  }, [layout]);

  useMotionValueEvent(scrollY, 'change', () => frame.render(layout));

  useEffect(() => {
    const inner = root.current?.querySelector(`.${styles.in}`);
    if (!inner) return;
    check.current = true;
    queue();
    const observer = new ResizeObserver(() => {
      check.current = true;
      queue();
    });
    observer.observe(inner);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending.current);
      pending.current = 0;
    };
  }, [queue]);

  return (
    <section
      ref={root}
      aria-labelledby="layout"
      className={styles.xv}
      data-diagram={hydrated ? '' : undefined}
      data-scroll={scrolling ? '' : undefined}
    >
      <div className={styles.in}>{children}</div>
    </section>
  );
}
