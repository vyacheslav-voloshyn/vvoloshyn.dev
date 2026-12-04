'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useArrivedBySoftNav, useStill } from '@/components/shell/MotionProvider';
import { UI } from '@/content/ui';
import type { Sheet } from '@/content/types';
import type { Locale } from '@/i18n/locales';

import { sketchSegments, wireBoxes } from './drawing';
import styles from './RevisionCanvas.module.css';

type Rev = 'a' | 'b' | 'c';
const REVS = ['a', 'b', 'c'] as const;

const SHOT_FILTER = 'grayscale(1) contrast(2.2) brightness(1.35) blur(5px)';
const SHOT_CLEAR = 'grayscale(0) contrast(1) brightness(1) blur(0px)';

type RevisionState = { rev: Rev; locale: Locale; superseded: boolean; play: () => void };
const RevisionContext = createContext<RevisionState | null>(null);

function useRevision(): RevisionState {
  const state = useContext(RevisionContext);
  if (!state) throw new Error('Revision parts render inside <RevisionCanvas>');
  return state;
}

/**
 * The sheet figure. It owns `data-rev`, which is C in the server HTML and on a
 * direct load, so the screenshot is never hidden for the first paint. After a
 * client navigation and on Redraw one GSAP timeline draws A, B and C. The
 * resting styles of each revision live in the CSS module; the timeline only
 * tweens inline styles over them and clears them at the end.
 */
export function RevisionCanvas({
  superseded,
  locale,
  children,
}: {
  superseded: boolean;
  locale: Locale;
  children: ReactNode;
}) {
  const still = useStill();
  const arrived = useArrivedBySoftNav();
  const [playing, setRev] = useState<Rev>(arrived && !still ? 'a' : 'c');
  const rev = still ? 'c' : playing;
  const figure = useRef<HTMLElement>(null);
  const run = useRef(0);
  const cancel = useRef<() => void>(() => {});

  const stop = useCallback(() => {
    run.current += 1;
    cancel.current();
    cancel.current = () => {};
  }, []);

  const play = useCallback(async () => {
    const id = ++run.current;
    let gsap: typeof import('gsap').gsap;
    try {
      ({ gsap } = await import('gsap'));
    } catch {
      if (id === run.current) setRev('c');
      return;
    }
    const fig = figure.current;
    if (!fig || id !== run.current) return;
    cancel.current();

    const sketch = fig.querySelector('[data-layer="sketch"]');
    const wire = fig.querySelector('[data-layer="wire"]');
    const shot = fig.querySelector('[data-layer="shot"]');
    const strokes = fig.querySelectorAll('[data-layer="sketch"] path');
    if (!sketch || !wire || !shot) return;

    const clear = () => {
      gsap.set(strokes, { clearProps: 'strokeDasharray,strokeDashoffset' });
      gsap.set(sketch, { clearProps: 'opacity' });
      gsap.set(wire, { clearProps: 'opacity,clipPath' });
      gsap.set(shot, { clearProps: 'opacity,filter' });
    };
    clear();
    setRev('a');

    const timeline = gsap.timeline({ onComplete: clear });
    timeline
      .fromTo(
        strokes,
        { strokeDasharray: 1, strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 0.75,
          ease: 'power2.inOut',
          stagger: 0.026,
          // The unit-less dash offset would otherwise be rounded to whole pixels every frame.
          autoRound: false,
        },
        0
      )
      .call(setRev, ['b'], 1.5)
      .fromTo(sketch, { opacity: 1 }, { opacity: 0.32, duration: 0.6 }, 1.5)
      .fromTo(
        wire,
        { opacity: 1, clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.inOut' },
        1.5
      )
      .call(setRev, ['c'], 2.7)
      // Without immediateRender this tween would set .32 at creation, over the opening 1.
      .fromTo(sketch, { opacity: 0.32 }, { opacity: 0, duration: 0.6, immediateRender: false }, 2.7)
      .fromTo(shot, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power1.out' }, 2.7)
      .fromTo(
        shot,
        { filter: SHOT_FILTER },
        { filter: SHOT_CLEAR, duration: 1.6, ease: 'power3.out' },
        2.7
      );
    cancel.current = () => {
      timeline.kill();
      clear();
    };
  }, []);

  useEffect(() => {
    if (!arrived || still) return;
    void play();
    return () => {
      stop();
      setRev('c');
    };
  }, [arrived, still, play, stop]);

  useEffect(() => {
    if (still) return;
    return () => {
      stop();
      setRev('c');
    };
  }, [still, stop]);

  useEffect(() => stop, [stop]);

  return (
    <RevisionContext.Provider value={{ rev, locale, superseded, play: () => void play() }}>
      <figure
        ref={figure}
        data-rev={rev}
        className={`${styles.fig} border-ink bg-sheet shadow-sheet m-0 border-[1.5px]`}
      >
        {children}
      </figure>
    </RevisionContext.Provider>
  );
}

/** The sketch and wireframe layers, hidden at rest, drawn from the sheet's page template. */
export function RevisionLayers({ tpl }: { tpl: Sheet['tpl'] }) {
  return (
    <>
      <svg
        data-layer="sketch"
        className={styles.sketch}
        viewBox="0 0 160 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <filter id="sheet-rough">
          <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale=".7" />
        </filter>
        <g filter="url(#sheet-rough)">
          {sketchSegments(tpl).map((s) => (
            <path
              key={s.d}
              d={s.d}
              pathLength={1}
              data-construction={s.construction ? '' : undefined}
            />
          ))}
        </g>
      </svg>
      <svg
        data-layer="wire"
        className={styles.wire}
        viewBox="0 0 160 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {wireBoxes(tpl).map((b) => (
          <g key={`${b.x}-${b.y}`}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} />
            {b.h > 5 ? (
              <text x={b.x + 1.6} y={b.y + 3.4}>
                {b.label}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </>
  );
}

/** The revision tag of the sheet header; a superseded sheet keeps its own. */
export function RevisionTag() {
  const { rev, locale, superseded } = useRevision();
  return (
    <span className="text-pencil-ink">
      {superseded ? UI.superseded[locale] : UI.revTags[rev][locale]}
    </span>
  );
}

const CHIP = 'border -mr-px flex-1 px-1.5 py-1 transition-colors duration-300';
const CHIP_STATE = {
  todo: 'border-hair text-ink-2',
  done: 'border-ink text-ink',
  current: 'border-ink bg-ink text-ground',
  production: 'border-pencil-ink bg-pencil-ink text-on-pencil',
} as const;

/** Revision chips of the title block: finished revisions, then the current one filled. */
export function RevisionChips() {
  const { rev, locale } = useRevision();
  const at = REVS.indexOf(rev);
  return (
    <span className="flex">
      {REVS.map((r, i) => {
        const state = i < at ? 'done' : i > at ? 'todo' : r === 'c' ? 'production' : 'current';
        return (
          <span
            key={r}
            aria-current={i === at ? 'step' : undefined}
            className={`${CHIP} ${CHIP_STATE[state]}`}
          >
            {UI.revisions[r][locale]}
          </span>
        );
      })}
    </span>
  );
}

/** Replays the drawing. Server-rendered and hidden by the `still` condition and without script, like the motion banner. */
export function RedrawButton() {
  const { locale, play } = useRevision();
  return (
    <div className="still:hidden mt-3.5 [@media(scripting:none)]:hidden">
      <button
        type="button"
        onClick={play}
        className="mono text-ink cursor-pointer border-0 bg-transparent px-3.5 py-[11px] text-[11px]/none font-semibold tracking-[.07em] uppercase shadow-[inset_0_0_0_1px_var(--hair)] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1px_var(--ink)]"
      >
        {UI.redraw[locale]}
      </button>
    </div>
  );
}
