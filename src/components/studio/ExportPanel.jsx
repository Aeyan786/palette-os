'use client';

import { useMemo, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { formatHsl, formatOklch, formatRgb } from '@/lib/color';
import { EXPORT_FORMATS, downloadText, exportFilename, toPlainList } from '@/lib/export';
import { ROLES } from '@/lib/palette';
import s from './Panels.module.css';

/** Copy or download the palette as CSS, Tailwind, JSON or W3C design tokens. */
export default function ExportPanel({ palette, onCopy }) {
  const [formatId, setFormatId] = useState('css');
  const format = EXPORT_FORMATS.find((f) => f.id === formatId);
  const code = useMemo(() => format.build(palette), [format, palette]);
  const filename = exportFilename(palette, format);

  return (
    <div className={s.stack}>
      <section className={s.section} aria-labelledby="export-title">
        <div className={s.sectionHead}>
          <h3 id="export-title">
            <Icon name="code" size={15} /> Tokens
          </h3>
        </div>
        <div className={s.formatTabs} role="tablist" aria-label="Export format">
          {EXPORT_FORMATS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={formatId === f.id} aria-controls="export-code" className={s.formatTab} onClick={() => setFormatId(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <div className={s.code}>
          <div className={s.codeBar}>
            <span>{filename}</span>
          </div>
          <pre id="export-code" role="tabpanel" tabIndex={0} aria-label={`${format.label} export`}>
            <code>{code}</code>
          </pre>
        </div>
        <div className={s.exportActions}>
          <button type="button" className="btn btn-dark btn-sm" onClick={() => downloadText(filename, code, format.mime)}>
            <Icon name="download" size={14} /> Download {format.ext.includes('json') ? 'JSON' : 'CSS'}
          </button>
          <button type="button" className="btn btn-light btn-sm" onClick={() => onCopy(code, `${format.label} tokens`)}>
            <Icon name="copy" size={14} /> Copy code
          </button>
        </div>
      </section>

      <section className={s.section} aria-labelledby="values-title">
        <div className={s.sectionHead}>
          <h3 id="values-title">
            <Icon name="droplet" size={15} /> Values
          </h3>
          <button type="button" className={s.chipBtn} onClick={() => onCopy(toPlainList(palette), 'Palette')}>
            <Icon name="copy" size={13} /> Copy palette
          </button>
        </div>
        <ul className={s.valueList}>
          {ROLES.map((role) => {
            const { hex, alpha } = palette.colors[role.key];
            const values = [
              ['HEX', hex.toUpperCase()],
              ['RGB', formatRgb(hex, alpha)],
              ['HSL', formatHsl(hex, alpha)],
              ['OKLCH', formatOklch(hex)],
            ];
            return (
              <li key={role.key}>
                <details className={s.valueItem}>
                  <summary className={s.valueSummary}>
                    <span className={s.valueSwatch} style={{ background: hex }} aria-hidden="true" />
                    <strong>{role.label}</strong>
                    <span className={s.mono}>{hex.toUpperCase()}</span>
                    <Icon name="chevronDown" size={15} className={s.valueChevron} />
                  </summary>
                  <div className={s.valueChips}>
                    {values.map(([kind, value]) => (
                      <button key={kind} type="button" className={s.valueChip} onClick={() => onCopy(value, `${role.label} ${kind}`)} title={`Copy ${value}`}>
                        <em>{kind}</em>
                        {value}
                      </button>
                    ))}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
