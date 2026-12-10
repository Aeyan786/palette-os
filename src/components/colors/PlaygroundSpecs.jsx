'use client';

import { useMemo, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { VISION_MODES, visionFilter } from '@/components/ui/VisionFilters';
import { copyText, EXPORT_FORMATS, exportFilename } from '@/lib/export';
import { contrastChecks } from '@/lib/palette';
import { playChime } from '@/lib/sound';
import s from './Playground.module.css';

function grade(ratio, min) {
  if (ratio >= 7) return { pass: true, text: 'AAA pass' };
  if (ratio >= min) return { pass: true, text: min >= 4.5 ? 'AA pass' : '3:1 pass' };
  if (ratio >= 3) return { pass: false, text: 'Large text only' };
  return { pass: false, text: 'Fails' };
}

/** Contrast matrix (#accessibility) and token handoff (#tokens) for the playground palette. */
export default function PlaygroundSpecs({ palette, vision, onVision, onFix }) {
  const toast = useToast();
  const [formatId, setFormatId] = useState('css');
  const format = EXPORT_FORMATS.find((f) => f.id === formatId);
  const code = useMemo(() => format.build(palette), [format, palette]);
  const checks = useMemo(() => contrastChecks(palette), [palette]);
  const matrix = checks.filter((c) => !c.advisory && c.id !== 'secondary-text');
  const advisory = checks.filter((c) => c.advisory);
  const failing = matrix.filter((c) => c.ratio < c.min).length;

  const copyCode = async () => {
    await copyText(code);
    playChime(880, 'sine', 0.14);
    toast('Tokens copied to clipboard', { color: palette.colors.primary.hex });
  };

  return (
    <div className={s.specs}>
      <div className={s.card} id="accessibility">
        <div className={s.cardHead}>
          <div>
            <h3>Contrast compliance</h3>
            <p className={s.cardSub}>{failing === 0 ? 'Every text pairing meets WCAG 2.2 AA.' : `${failing} text pairing${failing > 1 ? 's' : ''} below WCAG 2.2 AA.`}</p>
          </div>
          <div className={s.pills} role="group" aria-label="Color vision simulation">
            {VISION_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                className={s.pill}
                aria-pressed={vision === m.id}
                onClick={() => {
                  onVision(m.id);
                  playChime(500, 'sine', 0.08);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className={s.contrastGrid} style={{ filter: visionFilter(vision) }}>
          {matrix.map((c) => {
            const g = grade(c.ratio, c.min);
            return (
              <div key={c.id} className={s.cbox} style={{ background: c.bg, color: c.fg }}>
                <div className={s.cboxTop}>
                  <span title={c.usage}>{c.label}</span>
                  {!g.pass && (
                    <button type="button" className={s.fix} onClick={onFix}>
                      <Icon name="wand" size={11} /> Fix
                    </button>
                  )}
                </div>
                <div className={s.cboxMain}>
                  <b>Aa</b>
                  <div>
                    <div className={s.ratio}>{c.ratio.toFixed(1)}:1</div>
                    <div className={s.grade}>
                      <Icon name={g.pass ? 'check' : 'alert'} size={11} strokeWidth={2.5} /> {g.text}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className={s.advisory}>
          <span className={s.advisoryLabel}>UI graphics, 3:1 recommended</span>
          {advisory.map((c) => {
            const pass = c.ratio >= c.min;
            return (
              <span key={c.id} className={pass ? s.ok : s.warn}>
                <Icon name={pass ? 'check' : 'info'} size={13} strokeWidth={2.5} />
                {c.label} {c.ratio.toFixed(1)}:1
              </span>
            );
          })}
        </div>
      </div>

      <div className={s.card} id="tokens">
        <div className={s.cardHead}>
          <div>
            <h3>Production token handoff</h3>
            <p className={s.cardSub}>Roles plus derived hover, foreground and ring tokens.</p>
          </div>
          <div className={s.pills} role="tablist" aria-label="Token format">
            {EXPORT_FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={formatId === f.id}
                aria-controls="pg-token-code"
                className={s.pill}
                onClick={() => {
                  setFormatId(f.id);
                  playChime(580, 'triangle', 0.08);
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className={s.code}>
          <div className={s.codeBar}>
            <span>{exportFilename(palette, format)}</span>
            <button type="button" className={s.copyCode} onClick={copyCode}>
              <Icon name="copy" size={13} /> Copy code
            </button>
          </div>
          <pre id="pg-token-code" role="tabpanel" tabIndex={0} aria-label={`${format.label} tokens`}>
            <code>{code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
