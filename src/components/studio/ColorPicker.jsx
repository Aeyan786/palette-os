'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { clamp, hexToOklch, hexToRgb, hslToRgb, hsvToRgb, normalizeHex, oklchToHex, rgbToHex, rgbToHsl, rgbToHsv } from '@/lib/color';
import s from './ColorPicker.module.css';

const MODES = ['RGB', 'HSL', 'OKLCH'];
const round = (v, d = 0) => Math.round(v * 10 ** d) / 10 ** d;

/** HSV from hex, keeping the previous hue for greys (where hue is undefined). */
function toHsv(hex, keepHue) {
  const hsv = rgbToHsv(hexToRgb(hex));
  if ((hsv.s === 0 || hsv.v === 0) && keepHue !== undefined) hsv.h = keepHue;
  return hsv;
}

function channels(hex, mode) {
  if (mode === 'RGB') {
    const { r, g, b } = hexToRgb(hex);
    return [
      { key: 'r', label: 'R', value: r, min: 0, max: 255, step: 1 },
      { key: 'g', label: 'G', value: g, min: 0, max: 255, step: 1 },
      { key: 'b', label: 'B', value: b, min: 0, max: 255, step: 1 },
    ];
  }
  if (mode === 'HSL') {
    const { h, s: sat, l } = rgbToHsl(hexToRgb(hex));
    return [
      { key: 'h', label: 'H', value: round(h), min: 0, max: 360, step: 1 },
      { key: 's', label: 'S', value: round(sat), min: 0, max: 100, step: 1, unit: '%' },
      { key: 'l', label: 'L', value: round(l), min: 0, max: 100, step: 1, unit: '%' },
    ];
  }
  const { l, c, h } = hexToOklch(hex);
  return [
    { key: 'l', label: 'L', value: round(l * 100, 1), min: 0, max: 100, step: 0.5, unit: '%' },
    { key: 'c', label: 'C', value: round(c, 3), min: 0, max: 0.4, step: 0.005 },
    { key: 'h', label: 'H', value: round(h), min: 0, max: 360, step: 1 },
  ];
}

function fromChannels(hex, mode, key, value) {
  if (mode === 'RGB') return rgbToHex({ ...hexToRgb(hex), [key]: value });
  if (mode === 'HSL') return rgbToHex(hslToRgb({ ...rgbToHsl(hexToRgb(hex)), [key]: value }));
  const o = hexToOklch(hex);
  return oklchToHex({ ...o, [key]: key === 'l' ? value / 100 : value });
}

/**
 * Full color control for one role: SV area, hue + opacity sliders, HEX and
 * RGB / HSL / OKLCH inputs, and the browser eyedropper where supported.
 * `onChange(patch, coalesceKey)` receives `{ hex }` or `{ alpha }`.
 */
export default function ColorPicker({ hex, alpha, label, onChange }) {
  const [state, setState] = useState(() => ({ hex, hsv: toHsv(hex) }));
  const [mode, setMode] = useState('RGB');
  let { hsv } = state;
  if (state.hex !== hex) {
    // the color changed from outside (undo, preset, typed value): resync, keep hue for greys
    hsv = toHsv(hex, state.hsv.h);
    setState({ hex, hsv });
  }

  const commitHsv = (next) => {
    const nextHex = rgbToHex(hsvToRgb(next));
    setState({ hex: nextHex, hsv: next });
    if (nextHex !== hex) onChange({ hex: nextHex }, 'sv');
  };

  const pickArea = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    commitHsv({ ...hsv, s: clamp((e.clientX - rect.left) / rect.width), v: 1 - clamp((e.clientY - rect.top) / rect.height) });
  };

  const areaKeys = (e) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    commitHsv({ ...hsv, s: clamp(hsv.s + move[0]), v: clamp(hsv.v + move[1]) });
  };

  const eyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;
  const pickFromScreen = async () => {
    try {
      const result = await new window.EyeDropper().open();
      const picked = normalizeHex(result.sRGBHex);
      if (picked) onChange({ hex: picked }, null);
    } catch {
      /* user cancelled */
    }
  };

  const pureHue = `hsl(${round(hsv.h)} 100% 50%)`;

  return (
    <div className={s.picker}>
      <div
        className={s.area}
        style={{ backgroundColor: pureHue }}
        role="slider"
        tabIndex={0}
        aria-label={`${label} saturation and brightness`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={round(hsv.s * 100)}
        aria-valuetext={`Saturation ${round(hsv.s * 100)}%, brightness ${round(hsv.v * 100)}%`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pickArea(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pickArea(e);
        }}
        onKeyDown={areaKeys}
      >
        <span className={s.thumb} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }} />
      </div>

      <div className={s.sliders}>
        <div className={s.sliderStack}>
          <input
            type="range"
            className={`${s.range} ${s.hue}`}
            min="0"
            max="359"
            step="1"
            value={round(hsv.h)}
            onChange={(e) => commitHsv({ ...hsv, h: Number(e.target.value) })}
            aria-label={`${label} hue`}
          />
          <span className={s.alphaTrack} style={{ '--to': hex }}>
            <input
              type="range"
              className={`${s.range} ${s.alpha}`}
              min="0"
              max="100"
              step="1"
              value={Math.round(alpha * 100)}
              onChange={(e) => onChange({ alpha: Number(e.target.value) / 100 }, 'alpha')}
              aria-label={`${label} opacity`}
            />
          </span>
        </div>
        <span className={s.preview} aria-hidden="true">
          <span style={{ background: hex, opacity: alpha }} />
        </span>
        {eyeDropper && (
          <button type="button" className={s.dropper} onClick={pickFromScreen} title="Pick a color from the screen" aria-label="Pick a color from the screen">
            <Icon name="pipette" size={16} />
          </button>
        )}
      </div>

      <div className={s.fields}>
        <HexField hex={hex} label={label} onCommit={(next) => onChange({ hex: next }, null)} />
        <NumberField
          className={s.alphaField}
          label="Opacity"
          short="A"
          unit="%"
          value={Math.round(alpha * 100)}
          min={0}
          max={100}
          step={1}
          onCommit={(v) => onChange({ alpha: v / 100 }, 'alpha')}
        />
      </div>

      <div className={s.modeRow}>
        <div className={s.modes} role="group" aria-label="Color model">
          {MODES.map((m) => (
            <button key={m} type="button" className={s.mode} aria-pressed={mode === m} onClick={() => setMode(m)}>
              {m}
            </button>
          ))}
        </div>
        <div className={s.channels}>
          {channels(hex, mode).map((ch) => (
            <NumberField
              key={`${mode}-${ch.key}`}
              label={`${mode} ${ch.label}`}
              short={ch.label}
              unit={ch.unit}
              value={ch.value}
              min={ch.min}
              max={ch.max}
              step={ch.step}
              onCommit={(v) => {
                const next = fromChannels(hex, mode, ch.key, v);
                if (next !== hex) onChange({ hex: next }, `${mode}-${ch.key}`);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function HexField({ hex, label, onCommit }) {
  const [draft, setDraft] = useState(null);
  const valid = draft === null || Boolean(normalizeHex(draft));
  const commit = (value) => {
    const next = normalizeHex(value);
    if (next && next !== hex) onCommit(next);
  };
  return (
    <label className={`${s.field} ${s.hexField}`}>
      <span>HEX</span>
      <input
        value={draft ?? hex.toUpperCase()}
        spellCheck={false}
        autoComplete="off"
        maxLength={7}
        aria-label={`${label} hex`}
        aria-invalid={!valid}
        onChange={(e) => {
          setDraft(e.target.value);
          if (e.target.value.replace('#', '').length === 6) commit(e.target.value);
        }}
        onBlur={() => {
          if (draft !== null) commit(draft);
          setDraft(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setDraft(null);
        }}
      />
    </label>
  );
}

function NumberField({ label, short, unit, value, min, max, step, onCommit, className = '' }) {
  const [draft, setDraft] = useState(null);
  const commit = (raw) => {
    const n = Number(raw);
    if (raw === '' || !Number.isFinite(n)) return;
    onCommit(clamp(n, min, max));
  };
  return (
    <label className={`${s.field} ${className}`}>
      <span>{short}</span>
      <input
        type="number"
        inputMode="decimal"
        value={draft ?? value}
        min={min}
        max={max}
        step={step}
        aria-label={label}
        onChange={(e) => {
          setDraft(e.target.value);
          commit(e.target.value);
        }}
        onBlur={() => setDraft(null)}
      />
      {unit && <em>{unit}</em>}
    </label>
  );
}
