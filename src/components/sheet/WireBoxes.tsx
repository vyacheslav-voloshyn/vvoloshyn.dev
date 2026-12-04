import type { Sheet } from '@/content/types';

import { wireBoxes } from './drawing';
import styles from './WireBoxes.module.css';

/** The page template's wireframe, drawn in a 160 x 100 view box. Goes inside an `<svg>`. */
export function WireBoxes({ tpl }: { tpl: Sheet['tpl'] }) {
  return (
    <g className={styles.boxes}>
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
    </g>
  );
}
