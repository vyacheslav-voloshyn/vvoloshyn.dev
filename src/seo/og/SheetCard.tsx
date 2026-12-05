import { ogFontFamily } from './fonts';

const DISPLAY = ogFontFamily('Display');
const MONO = ogFontFamily('Mono');
const INK = '#14181b';
const GROUND = '#eef1f0';
const ACCENT = '#c43c00';

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Display size by title length, so a long Russian title wraps inside the sheet without clipping. */
function titleSize(title: string): number {
  if (title.length <= 18) return 132;
  if (title.length <= 32) return 108;
  if (title.length <= 48) return 88;
  return 72;
}

type Props = {
  no: string;
  title: string;
  kind: string;
  line: string;
  /** `none` keeps `line` as written, for an address; the default sets it uppercase. */
  lineCase?: 'upper' | 'none';
  name: string;
};

/** Text-only card; flexbox only, the renderer supports no grid. */
export function SheetCard({ no, title, kind, line, lineCase = 'upper', name }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        background: GROUND,
        padding: 36,
        color: INK,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          border: `1.5px solid ${INK}`,
          padding: '36px 44px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontFamily: MONO,
              fontSize: 30,
              color: ACCENT,
              letterSpacing: 2,
            }}
          >
            {no}
          </div>
          <div
            style={{
              display: 'flex',
              marginTop: 18,
              fontFamily: DISPLAY,
              fontWeight: 900,
              fontSize: titleSize(title),
              lineHeight: 0.92,
              textTransform: 'uppercase',
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 24,
              fontFamily: MONO,
              fontSize: 24,
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}
          >
            <div style={{ display: 'flex' }}>{kind}</div>
            <div
              style={{
                display: 'flex',
                marginTop: 8,
                textTransform: lineCase === 'upper' ? 'uppercase' : 'none',
              }}
            >
              {line}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              border: `1.5px solid ${INK}`,
              padding: '12px 20px',
              fontFamily: MONO,
              fontSize: 22,
            }}
          >
            <div style={{ display: 'flex' }}>{name}</div>
            <div style={{ display: 'flex', marginTop: 6 }}>vvoloshyn.dev</div>
          </div>
        </div>
      </div>
    </div>
  );
}
