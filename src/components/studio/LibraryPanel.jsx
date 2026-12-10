'use client';

import { useState } from 'react';
import Icon from '@/components/ui/Icon';
import PaletteStrip from './PaletteStrip';
import s from './Panels.module.css';

const dateFormat = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const when = (iso) => (iso ? dateFormat.format(new Date(iso)) : '');

/** Saved palettes (open, rename, duplicate, favorite, delete). Favorites are listed first. */
export default function LibraryPanel({ library, currentId, onOpen, onRename, onDuplicate, onDelete, onFavorite }) {
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [editing, setEditing] = useState(null); // { id, name }
  const q = query.trim().toLowerCase();

  const matches = (library || []).filter((p) => (!onlyFavorites || p.favorite) && (!q || p.name.toLowerCase().includes(q)));
  // stable sort: favorites first, each group keeps the library's most-recent-first order
  const saved = [...matches.filter((p) => p.favorite), ...matches.filter((p) => !p.favorite)];

  const commitRename = () => {
    if (editing?.name.trim()) onRename(editing.id, editing.name.trim());
    setEditing(null);
  };

  return (
    <div className={s.stack}>
      <label className={s.search}>
        <Icon name="search" size={15} />
        <input type="search" placeholder="Search palettes" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search palettes" />
      </label>

      <section className={s.section} aria-labelledby="saved-title">
        <div className={s.sectionHead}>
          <h3 id="saved-title">
            <Icon name="folder" size={15} /> Your palettes {library && <span className={s.count}>{library.length}</span>}
          </h3>
          <button type="button" className={`${s.chipBtn} ${onlyFavorites ? s.chipActive : ''}`} aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites((v) => !v)}>
            <Icon name="star" size={13} /> Favorites
          </button>
        </div>

        {library === null ? (
          <div className={s.loadingRow}>
            <span className="spinner" /> Loading your library…
          </div>
        ) : saved.length === 0 ? (
          <div className={s.empty}>
            <Icon name="bookmark" size={18} />
            <p>{library.length === 0 ? 'Nothing saved yet.' : 'No saved palettes match.'}</p>
          </div>
        ) : (
          <ul className={s.savedList}>
            {saved.map((p) => {
              const current = p.id === currentId;
              const isEditing = editing?.id === p.id;
              return (
                <li key={p.id} className={`${s.saved} ${current ? s.savedCurrent : ''}`}>
                  <PaletteStrip colors={p.colors} />
                  <div className={s.savedMain}>
                    {isEditing ? (
                      <input
                        className={s.renameInput}
                        value={editing.name}
                        maxLength={60}
                        autoFocus
                        aria-label="Palette name"
                        onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename();
                          if (e.key === 'Escape') setEditing(null);
                        }}
                      />
                    ) : (
                      <button type="button" className={s.savedName} onClick={() => onOpen(p)} disabled={current} title={current ? 'Open now' : `Open ${p.name}`}>
                        {p.name}
                      </button>
                    )}
                    <span className={s.savedMeta}>
                      {p.favorite && (
                        <span className={s.favTag}>
                          <Icon name="star" size={10} strokeWidth={2.4} /> Favorite
                        </span>
                      )}
                      <span className={s.small}>{current ? 'Open now' : `Saved ${when(p.updatedAt)}`}</span>
                    </span>
                  </div>
                  <div className={s.savedActions}>
                    <button
                      type="button"
                      className={`${s.iconBtn} ${p.favorite ? s.starOn : ''}`}
                      aria-pressed={Boolean(p.favorite)}
                      onClick={() => onFavorite(p.id, !p.favorite)}
                      aria-label={p.favorite ? `Remove ${p.name} from favorites` : `Add ${p.name} to favorites`}
                    >
                      <Icon name="star" size={15} />
                    </button>
                    <button type="button" className={s.iconBtn} onClick={() => setEditing({ id: p.id, name: p.name })} aria-label={`Rename ${p.name}`}>
                      <Icon name="edit" size={15} />
                    </button>
                    <button type="button" className={s.iconBtn} onClick={() => onDuplicate(p)} aria-label={`Duplicate ${p.name}`}>
                      <Icon name="copy" size={15} />
                    </button>
                    <button type="button" className={`${s.iconBtn} ${s.dangerBtn}`} onClick={() => onDelete(p)} aria-label={`Delete ${p.name}`}>
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
