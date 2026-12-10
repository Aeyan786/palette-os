'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { FEATURED_PALETTES, PALETTE_LIBRARY } from '@/data/palettes';
import { createPalette } from '@/lib/palette';
import { playChime } from '@/lib/sound';
import { useToast } from '@/components/ui/Toast';

const PlaygroundContext = createContext(null);

const fromEntry = (entry) => createPalette({ name: entry.name, colors: entry.colors, source: 'template' });

/** Starting point: a template picked on /templates (?palette=id), else the first featured preset. */
function initialState(initialId) {
  const entry = PALETTE_LIBRARY.find((p) => p.id === initialId);
  if (!entry) return { palette: fromEntry(FEATURED_PALETTES[0]), presetIndex: 0 };
  return { palette: fromEntry(entry), presetIndex: FEATURED_PALETTES.findIndex((p) => p.id === entry.id) };
}

/** Palette state for the guest playground on the Colors page. */
export function PlaygroundProvider({ initialId, children }) {
  const toast = useToast();
  const [initial] = useState(() => initialState(initialId));
  const [palette, setPalette] = useState(initial.palette);
  const [presetIndex, setPresetIndex] = useState(initial.presetIndex);
  const indexRef = useRef(Math.max(0, initial.presetIndex));

  const applyPalette = useCallback(
    (next, { announce, presetIdx = -1 } = {}) => {
      setPalette(next);
      setPresetIndex(presetIdx);
      if (presetIdx >= 0) indexRef.current = presetIdx;
      if (announce) toast(announce, { color: next.colors.primary.hex });
    },
    [toast],
  );

  const shuffle = useCallback(() => {
    const idx = (indexRef.current + 1) % FEATURED_PALETTES.length;
    const entry = FEATURED_PALETTES[idx];
    applyPalette(fromEntry(entry), { announce: `Preset: ${entry.name}`, presetIdx: idx });
    playChime(620 + Math.random() * 150, 'triangle', 0.14);
  }, [applyPalette]);

  const selectPreset = useCallback(
    (idx) => {
      applyPalette(fromEntry(FEATURED_PALETTES[idx]), { presetIdx: idx });
      playChime(600, 'sine', 0.08);
    },
    [applyPalette],
  );

  const updateRole = useCallback((role, hex) => {
    setPalette((p) => ({ ...p, name: p.source === 'custom' ? p.name : `${p.name} (edited)`, source: 'custom', colors: { ...p.colors, [role]: { ...p.colors[role], hex } } }));
    setPresetIndex(-1);
  }, []);

  // Space cycles presets when nothing interactive has focus.
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      const el = document.activeElement;
      const tag = el?.tagName?.toLowerCase();
      if (['input', 'textarea', 'select', 'button', 'a', 'summary'].includes(tag) || el?.isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      shuffle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shuffle]);

  const value = useMemo(
    () => ({ palette, presetIndex, applyPalette, shuffle, selectPreset, updateRole }),
    [palette, presetIndex, applyPalette, shuffle, selectPreset, updateRole],
  );

  return <PlaygroundContext.Provider value={value}>{children}</PlaygroundContext.Provider>;
}

export function usePlayground() {
  const ctx = useContext(PlaygroundContext);
  if (!ctx) throw new Error('usePlayground must be used inside <PlaygroundProvider>');
  return ctx;
}
