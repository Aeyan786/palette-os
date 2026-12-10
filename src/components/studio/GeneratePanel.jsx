'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { EXAMPLE_BRIEFS } from '@/data/palettes';
import { ROLE_KEYS, ROLES } from '@/lib/palette';
import { AI_MODE, suggestPalettes } from '@/lib/services/ai';
import PaletteStrip from './PaletteStrip';
import s from './Panels.module.css';

/** AI suggestions from a brief and lock-aware shuffle. */
export default function GeneratePanel({ locks, onApply, onShuffle }) {
  const [brief, setBrief] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);
  const lockedLabels = ROLES.filter((r) => locks[r.key]).map((r) => r.label);
  const understood = result ? [...new Set([...result.understood.keywords, ...result.understood.colors, ...result.understood.modifiers.map((m) => m.toLowerCase())])] : [];

  useEffect(() => () => abortRef.current?.abort(), []);

  const run = async (text) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const res = await suggestPalettes(text, { count: 3, signal: controller.signal });
      setResult(res);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  };

  return (
    <div className={s.stack}>
      {/* ---------- AI suggestions ---------- */}
      <section className={s.section} aria-labelledby="ai-title">
        <div className={s.sectionHead}>
          <h3 id="ai-title">
            <Icon name="sparkle" size={15} /> AI suggestions
          </h3>
          {AI_MODE === 'preview' && <span className={s.previewTag}>Preview mode</span>}
        </div>
        <form
          className={s.briefForm}
          onSubmit={(e) => {
            e.preventDefault();
            run(brief);
          }}
        >
          <label className={s.srOnly} htmlFor="brief">
            Describe your product or brand
          </label>
          <textarea
            id="brief"
            className={s.textarea}
            rows={3}
            maxLength={240}
            placeholder="e.g. Calm banking app for first-time investors, trustworthy but warm"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                run(brief);
              }
            }}
          />
          <div className={s.examples}>
            {EXAMPLE_BRIEFS.map((example) => (
              <button
                key={example}
                type="button"
                className={s.exampleChip}
                onClick={() => {
                  setBrief(example);
                  run(example);
                }}
              >
                {example}
              </button>
            ))}
          </div>
          <button type="submit" className="btn btn-dark btn-sm" disabled={loading}>
            {loading ? <span className="spinner" /> : <Icon name="wand" size={14} />}
            {loading ? 'Thinking…' : 'Suggest palettes'}
          </button>
        </form>

        {error && (
          <p className={s.errorText} role="alert">
            <Icon name="alert" size={14} /> {error}
          </p>
        )}

        {result && !loading && (
          <div className={s.results} aria-live="polite">
            <p className={s.understood}>
              Read your brief as{' '}
              {understood.length ? (
                understood.map((k) => (
                  <span key={k} className={s.keyword}>
                    {k}
                  </span>
                ))
              ) : (
                <span className={s.keyword}>an open direction</span>
              )}
            </p>
            {result.suggestions.map((sug) => (
              <article key={sug.id} className={s.suggestion}>
                <PaletteStrip colors={sug.palette.colors} tall />
                <div className={s.suggestionBody}>
                  <div className={s.suggestionHead}>
                    <strong>{sug.palette.name}</strong>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => onApply(sug.palette, { adoptName: true, label: `Applied “${sug.palette.name}”` })}>
                      Apply
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Shuffle ---------- */}
      <section className={s.section} aria-labelledby="shuffle-title">
        <div className={s.sectionHead}>
          <h3 id="shuffle-title">
            <Icon name="shuffle" size={15} /> Shuffle
          </h3>
          <span className={s.muted}>
            or press <kbd className={s.kbd}>Space</kbd>
          </span>
        </div>
        <button type="button" className="btn btn-light btn-sm" onClick={onShuffle} disabled={lockedLabels.length === ROLE_KEYS.length}>
          <Icon name="shuffle" size={14} /> Shuffle unlocked colors
        </button>
      </section>
    </div>
  );
}
