import s from './Scenery.module.css';

/*
 * Illustrations for the mockups: a misty sky, rolling hills and a tree, all drawn from the
 * palette (the scenery is tinted with --secondary, so a palette change repaints the landscape).
 */

// Hill silhouettes, back to front: start point, then cubic segments [c1x, c1y, c2x, c2y, x, y].
const HILLS = [
  { tone: 'far', start: [0, 150], segs: [[140, 110, 260, 128, 380, 120], [520, 110, 640, 70, 800, 92], [950, 112, 1060, 84, 1200, 96]] },
  { tone: 'mid', start: [0, 200], segs: [[170, 160, 320, 186, 470, 176], [640, 164, 760, 128, 930, 150], [1050, 166, 1130, 156, 1200, 148]] },
  { tone: 'near', start: [0, 250], segs: [[200, 214, 360, 236, 540, 226], [720, 216, 860, 196, 1010, 214], [1100, 225, 1160, 222, 1200, 216]], rows: 4 },
  { tone: 'front', start: [0, 312], segs: [[240, 282, 470, 296, 700, 290], [900, 285, 1060, 292, 1200, 278]], rows: 3 },
];

const curve = ({ start, segs }, dy = 0) => `M${start[0]} ${start[1] + dy} ${segs.map(([a, b, c, d, x, y]) => `C${a} ${b + dy} ${c} ${d + dy} ${x} ${y + dy}`).join(' ')}`;

/** Layered hills that stretch to fill their box (set width/height in CSS). */
export function Landscape({ className = '' }) {
  return (
    <svg className={`${s.hills} ${className}`} viewBox="0 0 1200 360" preserveAspectRatio="none" aria-hidden="true">
      {HILLS.map((h) => (
        <g key={h.tone}>
          <path d={`${curve(h)} V360 H0 Z`} className={s[h.tone]} />
          {Array.from({ length: h.rows || 0 }, (_, i) => (
            <path key={i} d={curve(h, 12 + i * 13)} className={s.rows} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      ))}
    </svg>
  );
}

const CANOPY = [
  [42, 116, 22, 'leafDark'],
  [160, 114, 24, 'leafDark'],
  [60, 98, 34, 'leafDark'],
  [140, 96, 36, 'leafDark'],
  [100, 82, 46, 'leafDark'],
  [86, 104, 28, 'leafMid'],
  [78, 64, 32, 'leafMid'],
  [124, 62, 34, 'leafMid'],
  [100, 46, 30, 'leafMid'],
  [90, 46, 15, 'leafLight'],
  [128, 52, 13, 'leafLight'],
  [66, 72, 13, 'leafLight'],
];

/** A broad, round-crowned tree standing on the ground line. */
export function Tree({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="196" rx="46" ry="4" className={s.shadow} />
      <path d="M95 197c1-26-1-46-4-66h11c1 20 3 40 5 66z" className={s.trunk} />
      <path d="M96 142c-9-11-21-18-34-22M101 137c10-12 24-18 38-22" className={s.branch} />
      {CANOPY.map(([cx, cy, r, tone]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} className={s[tone]} />
      ))}
    </svg>
  );
}

/** Misty sky backdrop: a box whose background fades from a tint of --secondary to the page. */
export function Sky({ className = '', children }) {
  return <div className={`${s.sky} ${className}`}>{children}</div>;
}

/** The mockup brand's mark: a two-leaf sprout. */
export function BrandMark({ size = 22, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 22V11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M12 12.5c0-5 3.5-8.5 9-8.5 0 5-3.5 8.5-9 8.5z" fill="currentColor" />
      <path d="M12 15.5c0-4.2-3-7-8-7 0 4.2 3 7 8 7z" fill="currentColor" />
    </svg>
  );
}
