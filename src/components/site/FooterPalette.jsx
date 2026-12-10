'use client';

import { useState } from 'react';
import { bestOn } from '@/lib/color';
import { copyText } from '@/lib/export';
import { playChime } from '@/lib/sound';
import { useToast } from '@/components/ui/Toast';
import styles from './FooterPalette.module.css';

/** Colors sampled from the rainbow-hills artwork directly above the strip. */
const SWATCHES = [
  { name: 'Marigold', hex: '#F07F1C', where: 'the orange bush' },
  { name: 'Ember', hex: '#EB4C34', where: 'the coral meadow' },
  { name: 'Rosewood', hex: '#C63C67', where: 'the magenta hills' },
  { name: 'Plum Dusk', hex: '#7C2779', where: 'the violet slopes' },
  { name: 'River Cobalt', hex: '#1B21B6', where: 'the river' },
  { name: 'Lagoon', hex: '#2F9095', where: 'the far hillside' },
  { name: 'Cypress', hex: '#436140', where: 'the cypress trees' },
];

const WORD = 'PALETTE OS';

/**
 * Hover (or keyboard-focus) a swatch and the wordmark repaints itself letter by
 * letter in that color. Click/tap pins the color and copies its HEX — on touch
 * screens, tapping is the way to explore.
 */
export default function FooterPalette() {
  const toast = useToast();
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const active = hovered ?? pinned;

  const pin = async (swatch) => {
    const unpin = pinned?.hex === swatch.hex;
    setPinned(unpin ? null : swatch);
    if (unpin) return;
    playChime(700 + SWATCHES.indexOf(swatch) * 40, 'sine', 0.12);
    const ok = await copyText(swatch.hex);
    toast(ok ? `${swatch.name} ${swatch.hex} copied` : `${swatch.name} ${swatch.hex}`, { color: swatch.hex });
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.strip} role="group" aria-label="Colors sampled from the artwork" onMouseLeave={() => setHovered(null)}>
        {SWATCHES.map((s) => {
          const isActive = active?.hex === s.hex;
          return (
            <button
              key={s.hex}
              type="button"
              className={`${styles.swatch} ${isActive ? styles.active : ''}`}
              style={{ '--sw': s.hex, '--on': bestOn(s.hex) }}
              aria-pressed={pinned?.hex === s.hex}
              aria-label={`${s.name}, ${s.hex}, from ${s.where}. Click to copy.`}
              onMouseEnter={() => setHovered(s)}
              onFocus={() => setHovered(s)}
              onBlur={() => setHovered(null)}
              onClick={() => pin(s)}
            >
              <span className={styles.label}>
                <span className={styles.name}>{s.name}</span>
                <span className={styles.hex}>{s.hex}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className={styles.mega}>
        <div className={styles.wordmark} role="img" aria-label="Palette OS">
          {WORD.split('').map((ch, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={ch === ' ' ? styles.space : undefined}
              style={{ color: active?.hex ?? '#000000', transitionDelay: `${i * 28}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>
        <p className={styles.readout} aria-live="polite">
          {active ? (
            <>
              <span className={styles.readoutDot} style={{ background: active.hex }} />
              {active.name} <span className={styles.readoutHex}>{active.hex}</span>
              <span className={styles.readoutWhere}>from {active.where}</span>
            </>
          ) : (
            <>
              <span className={styles.hintPointer}>Hover a color from the hills to repaint the wordmark</span>
              <span className={styles.hintTouch}>Tap a color from the hills to repaint the wordmark</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
