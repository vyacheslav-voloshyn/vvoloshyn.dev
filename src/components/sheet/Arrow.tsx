const PATHS = {
  left: 'M11 6H1M5 2L1 6l4 4',
  right: 'M1 6h10M7 2l4 4-4 4',
  'up-right': 'M2 10L10 2M4 2h6v6',
} as const;

/** Mono labels fall back to another font for arrow glyphs, so arrows are drawn. */
export function Arrow({
  direction,
  small = false,
}: {
  direction: keyof typeof PATHS;
  small?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={`inline-block ${small ? 'size-[.75em]' : 'size-[1em]'} fill-none stroke-current stroke-[1.5] align-[-0.125em] [stroke-linecap:round] [stroke-linejoin:round]`}
    >
      <path d={PATHS[direction]} />
    </svg>
  );
}

/** A label whose leading "←" or trailing "→" is replaced by a drawn arrow. */
export function ArrowText({ text }: { text: string }) {
  if (text.startsWith('← ')) {
    return (
      <>
        <Arrow direction="left" /> {text.slice(2)}
      </>
    );
  }
  if (text.endsWith(' →')) {
    return (
      <>
        {text.slice(0, -2)} <Arrow direction="right" />
      </>
    );
  }
  return text;
}
