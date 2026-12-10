'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import { PALETTE_LIBRARY } from '@/data/palettes';
import PaletteStrip from './PaletteStrip';
import s from './Panels.module.css';

/** Starter templates and a random start. Both keep any locked colors. */
export default function TemplatesPanel({ onUseTemplate, onRandom }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const templates = q ? PALETTE_LIBRARY.filter((t) => t.name.toLowerCase().includes(q) || t.tags.some((tag) => tag.includes(q))) : PALETTE_LIBRARY;

  return (
    <div className={s.stack}>
      <div className={s.toolRow}>
        <label className={s.search}>
          <Icon name="search" size={15} />
          <input type="search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search templates" />
        </label>
        <button type="button" className="btn btn-dark btn-sm" onClick={onRandom}>
          <Icon name="shuffle" size={14} /> Random start
        </button>
      </div>

      {templates.length === 0 ? (
        <div className={s.empty}>
          <Icon name="search" size={18} />
          <p>No templates match “{query.trim()}”.</p>
        </div>
      ) : (
        <div className={s.templateGrid}>
          {templates.map((t) => (
            <button key={t.id} type="button" className={s.template} onClick={() => onUseTemplate(t)} title={t.rationale}>
              <PaletteStrip colors={t.colors} />
              <strong>{t.name}</strong>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
