'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { motion, useSpring, useTransform } from 'motion/react';

import { useStill } from '@/components/shell/MotionProvider';

export type Preview = {
  no: string;
  title: string;
  rev: string;
  src: `/work/${string}.webp`;
  width: number;
  height: number;
};

const WIDTH = 340;
const OFFSET = 36;
const MARGIN = 16;
const FOLLOW = { stiffness: 150, damping: 24 };
const HOVER_QUERY = '(pointer: fine) and (min-width: 900px)';

function subscribe(onChange: () => void): () => void {
  const media = matchMedia(HOVER_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/**
 * A sheet that trails the pointer over the register rows. It exists only for a
 * fine pointer on a wide screen and is decoration: the rows are the links.
 */
export function RegisterPreview({ previews }: { previews: readonly Preview[] }) {
  const enabled = useSyncExternalStore(
    subscribe,
    () => matchMedia(HOVER_QUERY).matches,
    () => false
  );
  const still = useStill();
  const stillRef = useRef(still);
  const sheet = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<Preview | null>(null);
  const [on, setOn] = useState(false);

  const px = useSpring(0, FOLLOW);
  const py = useSpring(0, FOLLOW);
  // The transforms also run while rendering on the server, where there is no window.
  const x = useTransform(px, (v) => {
    if (typeof window === 'undefined') return v;
    return v + OFFSET + WIDTH > window.innerWidth - MARGIN ? v - OFFSET - WIDTH : v + OFFSET;
  });
  const y = useTransform(py, (v) => {
    if (typeof window === 'undefined') return v;
    const height = sheet.current?.offsetHeight ?? 0;
    const header = document.getElementById('site-header')?.offsetHeight ?? 0;
    return Math.min(Math.max(v - height / 2, header + 8), window.innerHeight - height - 12);
  });

  useEffect(() => {
    stillRef.current = still;
  }, [still]);

  useEffect(() => {
    const list = document.getElementById('work');
    if (!enabled || !list) return;
    let showing = false;
    const move = (px_: number, py_: number, snap: boolean) => {
      if (snap || stillRef.current) {
        px.jump(px_);
        py.jump(py_);
      } else {
        px.set(px_);
        py.set(py_);
      }
    };
    const over = (e: PointerEvent) => {
      const row = (e.target as Element).closest<HTMLElement>('[data-sheet]');
      const item = previews.find((p) => p.no === row?.dataset.sheet);
      if (!item) return;
      setCurrent(item);
      if (!showing) move(e.clientX, e.clientY, true);
      showing = true;
      setOn(true);
    };
    const track = (e: PointerEvent) => move(e.clientX, e.clientY, false);
    const leave = () => {
      showing = false;
      setOn(false);
    };
    list.addEventListener('pointerover', over);
    list.addEventListener('pointermove', track);
    list.addEventListener('pointerleave', leave);
    return () => {
      list.removeEventListener('pointerover', over);
      list.removeEventListener('pointermove', track);
      list.removeEventListener('pointerleave', leave);
      leave();
    };
  }, [enabled, previews, px, py]);

  if (!enabled) return null;
  return (
    <motion.div
      ref={sheet}
      aria-hidden="true"
      data-preview=""
      data-on={on}
      style={{ x, y, width: WIDTH }}
      className="border-ink bg-sheet shadow-sheet pointer-events-none invisible fixed top-0 left-0 z-[15] border-[1.5px] opacity-0 transition-[opacity,visibility] [transition-delay:0s,.2s] duration-200 data-[on=true]:visible data-[on=true]:opacity-100 data-[on=true]:[transition-delay:0s]"
    >
      <div className="border-ink mono flex justify-between border-b px-2.5 py-[7px] text-[11px]/none font-semibold tracking-[.04em]">
        <span>{current ? `${current.no} · ${current.title}` : ''}</span>
        <span className="uppercase">{current?.rev}</span>
      </div>
      <div className="relative aspect-[16/10] overflow-hidden">
        {current ? (
          <Image src={current.src} alt="" fill sizes="340px" className="object-cover object-top" />
        ) : null}
      </div>
    </motion.div>
  );
}
