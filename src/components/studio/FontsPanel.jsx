'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { FONT_PAIRINGS } from '@/data/fontPairings';
import { renderFamily } from '@/lib/fonts';
import s from './Panels.module.css';

const DEFAULT = { id: null, name: 'Default', families: 'Poppins', mood: '', sample: { fontFamily: 'var(--sans)', fontWeight: 600 } };

const OPTIONS = [
  DEFAULT,
  ...FONT_PAIRINGS.map((p) => ({
    id: p.id,
    name: p.name,
    families: `${p.heading.family} + ${p.body.family}`,
    mood: p.mood,
    sample: { fontFamily: renderFamily(p.heading), fontWeight: p.heading.weight },
  })),
];

/** Searchable Google Fonts pairings for the previews and exports. One is active at a time. */
export default function FontsPanel({ typographyId, onChange }) {
  const [query, setQuery] = useState('');
  const active = typographyId ?? null;
  const q = query.trim().toLowerCase();
  const shown = q ? OPTIONS.filter((o) => `${o.name} ${o.families} ${o.mood}`.toLowerCase().includes(q)) : OPTIONS;

  return (
    <div className={s.stack}>
      <label className={s.search}>
        <Icon name="search" size={15} />
        <input type="search" placeholder="Search fonts" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search fonts" />
      </label>

      {shown.length === 0 ? (
        <div className={s.empty}>
          <Icon name="search" size={18} />
          <p>No fonts match “{query.trim()}”.</p>
        </div>
      ) : (
        <ul className={s.fontList} aria-label="Font pairings">
          {shown.map((option) => {
            const on = option.id === active;
            return (
              <li key={option.id ?? 'default'}>
                <button type="button" className={s.fontOption} aria-pressed={on} onClick={() => !on && onChange(option.id)}>
                  <span className={s.fontSample} style={option.sample} aria-hidden="true">
                    Aa
                  </span>
                  <span className={s.fontMeta}>
                    <strong>{option.name}</strong>
                    <span>{option.families}</span>
                  </span>
                  {on && <Icon name="check" size={15} strokeWidth={2.6} className={s.fontCheck} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
