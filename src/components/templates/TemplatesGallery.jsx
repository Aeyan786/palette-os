'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeferredValue, useMemo, useState } from 'react';
import AuthPrompt from '@/components/auth/AuthPrompt';
import { useAuth } from '@/components/providers/AuthProvider';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { PALETTE_LIBRARY } from '@/data/palettes';
import { copyText } from '@/lib/export';
import { createPalette, ROLES, themeVars } from '@/lib/palette';
import { stashHandoff } from '@/lib/services/palettes';
import s from './Templates.module.css';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'product', label: 'SaaS & product', tags: ['saas', 'dashboard', 'app', 'b2b', 'devtools'] },
  { id: 'dark', label: 'Dark mode', tags: ['dark'] },
  { id: 'finance', label: 'Finance', tags: ['fintech', 'finance', 'banking'] },
  { id: 'health', label: 'Health & care', tags: ['healthcare', 'wellness', 'care'] },
  { id: 'luxury', label: 'Luxury & fashion', tags: ['luxury', 'fashion'] },
  { id: 'minimal', label: 'Minimal', tags: ['minimal'] },
  { id: 'creative', label: 'Creative & bold', tags: ['creative', 'bold', 'playful'] },
  { id: 'lifestyle', label: 'Lifestyle', tags: ['food', 'travel', 'kids', 'outdoor', 'nature'] },
];

const inFilter = (entry, filter) => !filter.tags || entry.tags.some((t) => filter.tags.includes(t));

const TEMPLATES = PALETTE_LIBRARY.map((entry) => ({
  ...entry,
  palette: createPalette({ name: entry.name, colors: entry.colors, source: 'template' }),
  haystack: [entry.name, ...entry.tags, entry.rationale].join(' ').toLowerCase(),
}));

export default function TemplatesGallery() {
  const { status } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [filterId, setFilterId] = useState('all');
  const [query, setQuery] = useState('');
  const [gate, setGate] = useState(null);
  const deferredQuery = useDeferredValue(query);
  const filter = FILTERS.find((f) => f.id === filterId);

  const results = useMemo(() => {
    const words = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return TEMPLATES.filter((t) => inFilter(t, filter) && words.every((w) => t.haystack.includes(w)));
  }, [filter, deferredQuery]);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.id, TEMPLATES.filter((t) => inFilter(t, f)).length])), []);

  const copyHex = async (hex, label) => {
    await copyText(hex.toUpperCase());
    toast(`Copied ${label} ${hex.toUpperCase()}`, { color: hex });
  };

  const copyAll = async (template) => {
    await copyText(ROLES.map((r) => template.palette.colors[r.key].hex.toUpperCase()).join(', '));
    toast(`Copied all 7 colors of “${template.name}”`, { color: template.palette.colors.primary.hex });
  };

  const openInStudio = (template) => {
    if (status === 'authenticated') {
      stashHandoff(template.palette, 'studio');
      router.push('/studio');
      return;
    }
    setGate(template.palette);
  };

  const reset = () => {
    setFilterId('all');
    setQuery('');
  };

  return (
    <section className={s.section} aria-label="Template gallery">
      <div className="wrap">
        <div className={s.toolbar}>
          <div className={s.filters} role="group" aria-label="Filter templates">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" className={s.filter} aria-pressed={filterId === f.id} onClick={() => setFilterId(f.id)}>
                {f.label}
                <span className={s.count}>{counts[f.id]}</span>
              </button>
            ))}
          </div>
          <label className={s.search}>
            <Icon name="search" size={15} />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, mood or industry" aria-label="Search templates" />
          </label>
        </div>

        <p className={s.summary} role="status">
          {results.length === TEMPLATES.length ? `All ${TEMPLATES.length} templates` : `${results.length} of ${TEMPLATES.length} templates`}
          {filterId !== 'all' && ` in ${filter.label}`}
          {deferredQuery.trim() && ` matching “${deferredQuery.trim()}”`}
        </p>

        {results.length ? (
          <ul className={s.grid}>
            {results.map((t) => (
              <li key={t.id}>
                <TemplateCard template={t} onCopyHex={copyHex} onCopyAll={copyAll} onOpen={openInStudio} />
              </li>
            ))}
          </ul>
        ) : (
          <div className={s.empty}>
            <Icon name="search" size={22} />
            <p>No templates match those filters.</p>
            <button type="button" className="btn btn-dark btn-sm" onClick={reset}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      {gate && <AuthPrompt intent="studio" palette={gate} onClose={() => setGate(null)} />}
    </section>
  );
}

function TemplateCard({ template, onCopyHex, onCopyAll, onOpen }) {
  const vars = useMemo(() => themeVars(template.palette), [template.palette]);
  const titleId = `tpl-${template.id}`;

  return (
    <article className={s.card} aria-labelledby={titleId}>
      <div className={s.mock} style={vars} aria-hidden="true">
        <div className={s.mockNav}>
          <span className={s.mockLogo} />
          <span className={s.mockLinks}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.mockCta}>Sign up</span>
        </div>
        <div className={s.mockBody}>
          <div className={s.mockHero}>
            <span className={s.mockBadge}>New</span>
            <b className={s.mockH} />
            <b className={`${s.mockH} ${s.mockHShort}`} />
            <i className={s.mockP} />
            <span className={s.mockBtns}>
              <span className={s.mockPrimary}>Get started</span>
              <span className={s.mockSecondary}>Demo</span>
            </span>
          </div>
          <div className={s.mockCard}>
            <span className={s.mockBars}>
              <i style={{ height: '55%' }} />
              <i style={{ height: '85%' }} />
              <i style={{ height: '40%' }} />
              <i style={{ height: '70%' }} />
            </span>
          </div>
        </div>
      </div>

      <div className={s.swatches}>
        {ROLES.map((role) => {
          const hex = template.palette.colors[role.key].hex;
          return (
            <button
              key={role.key}
              type="button"
              className={s.swatch}
              style={{ background: hex }}
              onClick={() => onCopyHex(hex, `${template.name} ${role.label.toLowerCase()}`)}
              aria-label={`Copy ${role.label} ${hex.toUpperCase()}`}
              title={`${role.label} ${hex.toUpperCase()}`}
            />
          );
        })}
      </div>

      <div className={s.body}>
        <div className={s.nameRow}>
          <h2 id={titleId} className={s.name} >
            {template.name}
          </h2>
          <button type="button" className={s.iconBtn} onClick={() => onCopyAll(template)} aria-label={`Copy all ${template.name} hex codes`} title="Copy all HEX codes">
            <Icon name="copy" size={14} />
          </button>
        </div>
        <ul className={s.tags} aria-label="Tags">
          {template.tags.slice(0, 3).map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>

      <div className={s.actions}>
        <Link className="btn btn-light btn-sm" href={`/colors?palette=${template.id}`}>
          <Icon name="eye" size={14} /> Try it live
        </Link>
        <button type="button" className="btn btn-dark btn-sm" onClick={() => onOpen(template)}>
          Open in Studio <Icon name="arrowRight" size={14} />
        </button>
      </div>
    </article>
  );
}
