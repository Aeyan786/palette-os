'use client';

import { useCallback, useId, useState } from 'react';
import { bestOn } from '@/lib/color';
import styles from './charts.module.css';

/** Tracks an element's content width so charts draw in real pixels (no stretched strokes). */
function useWidth(fallback = 480) {
  const [width, setWidth] = useState(fallback);
  const ref = useCallback((el) => {
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(120, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function niceTicks(max, count = 4) {
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || raw;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}K` : String(Math.round(n)));

/**
 * Static multi-series line chart for the previews. Series 0 gets a ~10% area wash;
 * the lead series ends in a marker with its value as a direct label.
 */
export function LineChart({ series, labels, height = 220 }) {
  const [wrapRef, width] = useWidth();
  const gradId = useId();

  const pad = { top: 14, right: 46, bottom: 26, left: 40 };
  const w = width - pad.left - pad.right;
  const h = height - pad.top - pad.bottom;
  const max = Math.max(...series.flatMap((s) => s.values)) * 1.08;
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1] || 1;
  const n = labels.length;
  const x = (i) => pad.left + (n === 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v) => pad.top + h - (v / top) * h;
  const path = (values) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const labelEvery = Math.ceil(n / Math.max(2, Math.floor(w / 70)));

  const last = n - 1;

  return (
    <div className={styles.chart}>
      <div className={styles.chartHead}>
        <ul className={styles.legend}>
          {series.map((s) => (
            <li key={s.name}>
              <span className={styles.lineKey} style={{ background: s.color }} />
              {s.name}
            </li>
          ))}
        </ul>
      </div>

      <div ref={wrapRef} className={styles.plot}>
        <svg width={width} height={height} className={styles.svg} aria-hidden="true">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={series[0].color} stopOpacity="0.14" />
              <stop offset="100%" stopColor={series[0].color} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={pad.left + w} y1={y(t)} y2={y(t)} className={styles.grid} />
              <text x={pad.left - 8} y={y(t)} className={styles.axis} textAnchor="end" dominantBaseline="middle">
                {compact(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) =>
            i % labelEvery === 0 || i === last ? (
              <text key={l} x={x(i)} y={height - 6} className={styles.axis} textAnchor={i === 0 ? 'start' : i === last ? 'end' : 'middle'}>
                {l}
              </text>
            ) : null,
          )}
          <path d={`${path(series[0].values)} L${x(last)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${gradId})`} />
          {series
            .slice()
            .reverse()
            .map((s) => (
              <path key={s.name} d={path(s.values)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            ))}
          {/* end marker + direct label for the lead series */}
          <circle cx={x(last)} cy={y(series[0].values[last])} r="4.5" fill={series[0].color} className={styles.ring} />
          <text x={x(last) + 9} y={y(series[0].values[last])} className={styles.endLabel} dominantBaseline="middle">
            {compact(series[0].values[last])}
          </text>
        </svg>
      </div>
    </div>
  );
}

/** Horizontal bars, one series, with the value at the tip. */
export function BarList({ items, color, format = (v) => v }) {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <ul className={styles.barList}>
      {items.map((item) => (
        <li key={item.label} className={styles.barRow}>
          <div className={styles.barLabel}>{item.label}</div>
          <div className={styles.barTrack}>
            <span
              className={styles.bar}
              style={{
                width: `${(item.value / max) * 100}%`,
                background: color,
              }}
            />
            <span className={styles.barValue}>{format(item.value)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Tall segmented bar (one whole split into parts) with legend in block order. */
export function SegmentedBar({ parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div>
      <div className={styles.segBar}>
        {parts.map((p) => {
          const share = Math.round((p.value / total) * 100);
          return (
            <span
              key={p.label}
              className={styles.seg}
              style={{
                flexGrow: p.value,
                background: p.color,
                color: bestOn(p.solid || '#888888', '#ffffff', '#111114'),
              }}
            >
              {share >= 12 ? `${share}%` : ''}
            </span>
          );
        })}
      </div>
      <ul className={styles.legend} style={{ marginTop: 10 }}>
        {parts.map((p) => (
          <li key={p.label}>
            <span className={styles.rectKey} style={{ background: p.color }} />
            {p.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 12-point sparkline: de-emphasised line, current point in the brand color. */
export function Sparkline({ values, color = 'var(--primary)', width = 96, height = 30 }) {
  const max = Math.max(...values),
    min = Math.min(...values);
  const sx = (i) => 2 + (i / (values.length - 1)) * (width - 8);
  const sy = (v) => 4 + (1 - (v - min) / (max - min || 1)) * (height - 8);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const last = values.length - 1;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className={styles.spark}>
      <path d={d} fill="none" stroke="rgb(var(--foreground-rgb) / 0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sx(last)} cy={sy(values[last])} r="4" fill={color} className={styles.ring} />
    </svg>
  );
}

/** Capacity meter: fill carries severity, track is the muted surface. */
export function Meter({ value, label, detail }) {
  const tone = value >= 90 ? 'var(--danger)' : value >= 75 ? 'var(--warning)' : 'var(--primary)';
  return (
    <div className={styles.meter}>
      <div className={styles.meterHead}>
        <span>{label}</span>
        <span className={styles.meterValue}>{value}%</span>
      </div>
      <div className={styles.meterTrack}>
        <span style={{ width: `${value}%`, background: tone }} />
      </div>
      {detail && <div className={styles.meterDetail}>{detail}</div>}
    </div>
  );
}
