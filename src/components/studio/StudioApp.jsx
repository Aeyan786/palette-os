'use client';

import { useRouter } from 'next/navigation';
import { use, useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import { browser } from 'react-dom';
import { useAuth } from '@/components/providers/AuthProvider';
import Dialog from '@/components/ui/Dialog';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { copyText } from '@/lib/export';
import { shufflePalette } from '@/lib/generate';
import { findPairing } from '@/data/fontPairings';
import { contrastChecks, createPalette, normalizeTypography, ROLE_KEYS } from '@/lib/palette';
import { KEYS, readJSON, writeJSON } from '@/lib/storage';
import { deletePalette, listPalettes, loadWorkspace, peekHandoff, savePalette, saveWorkspace, setFavorite, takeHandoff } from '@/lib/services/palettes';
import ChecksPanel from './ChecksPanel';
import ColorsPanel from './ColorsPanel';
import ExportPanel from './ExportPanel';
import FontsPanel from './FontsPanel';
import GeneratePanel from './GeneratePanel';
import LibraryPanel from './LibraryPanel';
import PreviewStage from './PreviewStage';
import TemplatesPanel from './TemplatesPanel';
import StudioLoading from './StudioLoading';
import TopBar from './TopBar';
import { baseOf, initStudio, saveStatus, studioReducer } from './studioState';
import s from './Studio.module.css';

const TABS = [
  { id: 'colors', label: 'Colors', icon: 'droplet' },
  { id: 'fonts', label: 'Fonts', icon: 'type' },
  { id: 'templates', label: 'Templates', icon: 'grid' },
  { id: 'generate', label: 'Generate', icon: 'sparkle' },
  { id: 'checks', label: 'Checks', icon: 'shield' },
  { id: 'library', label: 'Library', icon: 'folder' },
  { id: 'export', label: 'Export', icon: 'download' },
];

const INTENT_TAB = {
  generate: 'generate',
  fix: 'checks',
  scales: 'colors',
  fonts: 'fonts',
};

// Below this width the preview sits on top and the tools stack under it, always open.
const NARROW = '(max-width: 960px)';
const subscribeNarrow = (onChange) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
};
const isNarrow = () => window.matchMedia(NARROW).matches;

const isTyping = (el) => {
  const tag = el?.tagName?.toLowerCase();
  return el?.isContentEditable || tag === 'textarea' || tag === 'select' || (tag === 'input' && !['range', 'checkbox', 'radio', 'button', 'color'].includes(el.type));
};

/**
 * Studio entry: browser-only (session and drafts live in localStorage) and gated
 * by the mock session. Signed-out visitors are sent to /login and come back here.
 */
export default function StudioApp() {
  use(browser('The Studio reads your session and drafts from localStorage.'));
  const { status, user, signOut } = useAuth();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated' && !leaving) router.replace('/login?next=%2Fstudio');
  }, [status, leaving, router]);

  if (leaving) return <StudioLoading label="Signing out…" />;
  if (status !== 'authenticated') return <StudioLoading label={status === 'unauthenticated' ? 'Redirecting to sign in…' : 'Opening the Studio…'} />;

  const handleSignOut = async () => {
    setLeaving(true);
    await signOut();
    router.replace('/');
  };

  return <StudioWorkspace key={user.id} user={user} onSignOut={handleSignOut} />;
}

function StudioWorkspace({ user, onSignOut }) {
  const toast = useToast();
  const [handoff] = useState(() => peekHandoff());
  const [state, dispatch] = useReducer(studioReducer, null, () => initStudio({ handoff, workspace: loadWorkspace(user.id) }));
  const { palette, locks, base } = state;
  const status = saveStatus(state);

  const [tab, setTab] = useState(() => INTENT_TAB[handoff?.intent] || 'colors');
  // Side panel can collapse to the icon rail (desktop only); the choice is remembered.
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);
  const [panelOpen, setPanelOpen] = useState(() => Boolean(INTENT_TAB[handoff?.intent]) || readJSON(KEYS.studioPanel, 'open') !== 'closed');
  const expanded = panelOpen || narrow;
  const showPanel = (open) => {
    setPanelOpen(open);
    writeJSON(KEYS.studioPanel, open ? 'open' : 'closed');
  };
  const [selected, setSelected] = useState('primary');
  const [view, setView] = useState('website');
  const [viewport, setViewport] = useState('desktop');
  const [spotlight, setSpotlight] = useState(null);
  const [library, setLibrary] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState(null); // palette waiting for "unsaved changes" confirmation
  const [deleting, setDeleting] = useState(null);
  const panelRef = useRef(null);

  const failing = useMemo(() => contrastChecks(palette).filter((c) => !c.advisory && c.ratio < c.min).length, [palette]);

  /* ---------------- persistence ---------------- */
  const refreshLibrary = useCallback(() => listPalettes(user.id).then(setLibrary), [user.id]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  // Draft autosave: debounced while editing, flushed when the page is hidden or left,
  // so a save followed by an immediate reload never restores a stale "unsaved" draft.
  const latestWorkspace = useRef(null);
  useEffect(() => {
    latestWorkspace.current = { palette, base, locks };
    const t = setTimeout(() => saveWorkspace(user.id, latestWorkspace.current), 300);
    return () => clearTimeout(t);
  }, [user.id, palette, base, locks]);

  useEffect(() => {
    const flush = () => {
      if (latestWorkspace.current) saveWorkspace(user.id, latestWorkspace.current);
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [user.id]);

  /* ---------------- palette actions ---------------- */
  const copy = async (text, label) => {
    await copyText(text);
    toast(`Copied ${label}`);
  };

  // A locked color never changes: edits, fixes and fresh starts all leave it as it is.
  const updateRole = (role, patch, key) => {
    if (locks[role]) return;
    dispatch({
      type: 'set',
      key: key ? `${role}:${key}` : null,
      palette: (p) => ({ ...p, colors: { ...p.colors, [role]: { ...p.colors[role], ...patch } } }),
    });
  };

  const rename = (name) => dispatch({ type: 'set', key: 'name', palette: (p) => ({ ...p, name }) });

  const setTypography = (id) => {
    dispatch({
      type: 'set',
      palette: (p) => ({ ...p, typography: normalizeTypography(id) }),
    });
    const pairing = findPairing(id);
    toast(pairing ? `Fonts set to ${pairing.heading.family} + ${pairing.body.family}` : 'Back to the default preview fonts');
  };

  const shuffle = () => {
    if (ROLE_KEYS.every((k) => locks[k])) return;
    dispatch({ type: 'set', palette: (p) => shufflePalette(p, locks) });
  };

  const apply = (incoming, { adoptName, label }) => {
    const kept = ROLE_KEYS.filter((k) => locks[k]);
    dispatch({
      type: 'set',
      palette: (p) => {
        const colors = { ...incoming.colors };
        kept.forEach((k) => {
          colors[k] = p.colors[k];
        });
        return {
          ...p,
          colors,
          softness: incoming.softness ?? p.softness,
          name: adoptName && !p.id ? incoming.name : p.name,
        };
      },
    });
    toast(kept.length ? `${label}, keeping ${kept.length} locked` : label, {
      color: incoming.colors.primary.hex,
    });
  };

  const fix = (role, hex, label) => {
    if (locks[role]) return;
    updateRole(role, { hex }, null);
    toast(`${label} now passes`, { color: hex });
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const prevId = palette.id ?? null;
      const stored = await savePalette(user.id, palette);
      dispatch({ type: 'saved', stored, prevId });
      toast(`Saved “${stored.name}” to your library`, {
        color: stored.colors.primary.hex,
      });
      refreshLibrary();
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    if (!base.palette) return;
    dispatch({ type: 'set', palette: { ...base.palette, id: palette.id } });
    toast('Reset to the last saved version. Undo with Ctrl + Z.');
  };

  /**
   * Replaces the working palette; asks first if the current one has unsaved changes.
   * Opening a saved palette (`unlock`) clears the locks, which belonged to the old colors.
   */
  const switchTo = (next, message, { unlock = false } = {}) => {
    if (status === 'unsaved') {
      setPending({ palette: next, message, unlock });
      return;
    }
    openPalette(next, message, unlock);
  };

  const openPalette = (next, message, unlock) => {
    dispatch({ type: 'set', palette: next, base: baseOf(next) });
    if (unlock) dispatch({ type: 'unlockAll' });
    setSpotlight(null);
    toast(message, { color: next.colors.primary.hex });
  };

  const confirmSwitch = async (saveFirst) => {
    const { palette: next, message, unlock } = pending;
    setPending(null);
    if (saveFirst) await save();
    openPalette(next, message, unlock);
  };

  /** A fresh start (template or random) that keeps the locked colors and the current fonts. */
  const lockedKeys = ROLE_KEYS.filter((k) => locks[k]);
  const startFrom = (fresh, message) => {
    const colors = { ...fresh.colors };
    lockedKeys.forEach((k) => {
      colors[k] = palette.colors[k];
    });
    const kept = lockedKeys.length ? `, keeping ${lockedKeys.length} locked` : '';
    switchTo({ ...fresh, colors, typography: palette.typography ?? null }, message + kept);
  };

  const templateActions = {
    useTemplate: (t) => startFrom(createPalette({ name: t.name, colors: t.colors, source: 'template' }), `Started from “${t.name}”`),
    random: () => {
      const blank = createPalette({ name: 'Untitled palette' });
      startFrom({ ...shufflePalette({ ...blank, colors: palette.colors }, locks), id: null, name: 'Untitled palette' }, 'Started a random palette');
    },
  };

  const libraryActions = {
    open: (p) => switchTo(p, `Opened “${p.name}”`, { unlock: true }),
    rename: async (id, name) => {
      const entry = library?.find((p) => p.id === id);
      if (!entry || entry.name === name) return;
      const stored = await savePalette(user.id, { ...entry, name });
      if (id === palette.id) {
        dispatch({
          type: 'set',
          key: 'name',
          palette: (p) => ({ ...p, name }),
        });
        dispatch({ type: 'saved', stored, prevId: id });
      }
      refreshLibrary();
    },
    duplicate: async (p) => {
      const stored = await savePalette(user.id, {
        ...p,
        id: null,
        favorite: false,
        name: `${p.name} copy`.slice(0, 60),
      });
      toast(`Duplicated as “${stored.name}”`);
      refreshLibrary();
    },
    favorite: async (id, value) => {
      setLibrary((list) => list?.map((p) => (p.id === id ? { ...p, favorite: value } : p)) ?? list);
      await setFavorite(user.id, id, value);
    },
  };

  const confirmDelete = async () => {
    const target = deleting;
    setDeleting(null);
    await deletePalette(user.id, target.id);
    if (target.id === palette.id) dispatch({ type: 'forget', id: target.id });
    toast(`Deleted “${target.name}”`);
    refreshLibrary();
  };

  /** Opens a panel (expanding the sidebar if needed); on mobile also brings it back under the sticky preview. */
  const openTab = (id) => {
    setTab(id);
    if (!panelOpen) showPanel(true);
    const panel = panelRef.current;
    if (!panel || !narrow) return;
    const stickyBottom = window.innerHeight * 0.46;
    if (id === 'export' || panel.getBoundingClientRect().top < stickyBottom) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /** Rail click: the active tab collapses the sidebar, like Canva; any other tab opens it. */
  const onRailTab = (id) => {
    if (id === tab && expanded && !narrow) showPanel(false);
    else openTab(id);
  };

  /* ---------------- hand-off & shortcuts ---------------- */
  useEffect(() => {
    if (!handoff) return undefined;
    takeHandoff();
    const t = setTimeout(() => {
      if (handoff.intent === 'save') save();
      else if (handoff.intent === 'fonts' && handoff.typography) toast(`Applied the ${handoff.typography.name} pairing. Undo with Ctrl + Z.`);
      else if (handoff.palette)
        toast(`Opened “${handoff.palette.name}” in the Studio`, {
          color: handoff.palette.colors?.primary?.hex,
        });
    }, 0);
    return () => clearTimeout(t);
    // run once for the hand-off captured on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (document.querySelector('dialog[open]')) return;
      if (mod && key === 's') {
        e.preventDefault();
        if (status !== 'saved') save();
        return;
      }
      if (isTyping(document.activeElement)) return;
      if (mod && key === 'z') {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
      } else if (mod && key === 'y') {
        e.preventDefault();
        dispatch({ type: 'redo' });
      } else if (e.code === 'Space' && !mod && !e.repeat) {
        const el = document.activeElement;
        if (el && el !== document.body && el.closest('button, a, input, select, textarea, summary, [role="slider"], [tabindex]')) return;
        e.preventDefault();
        shuffle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className={s.app}>
      <TopBar
        palette={palette}
        status={status}
        saving={saving}
        canUndo={state.past.length > 0}
        canRedo={state.future.length > 0}
        canReset={status === 'unsaved' && Boolean(base.palette)}
        user={user}
        onRename={rename}
        onUndo={() => dispatch({ type: 'undo' })}
        onRedo={() => dispatch({ type: 'redo' })}
        onReset={reset}
        onSave={save}
        onSignOut={onSignOut}
      />

      <div className={s.body}>
        <aside className={s.tools} ref={panelRef} aria-label="Palette tools" data-expanded={expanded || undefined}>
          <div className={s.rail} role="tablist" aria-label="Studio panels" aria-orientation={narrow ? 'horizontal' : 'vertical'}>
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={expanded && tab === t.id}
                aria-controls="studio-panel"
                className={s.railTab}
                onClick={() => onRailTab(t.id)}
              >
                <span className={s.railIcon}>
                  <Icon name={t.icon} size={19} />
                </span>
                <span className={s.railLabel}>{t.label}</span>
                {t.id === 'checks' && failing > 0 && <em className={s.tabBadge}>{failing}</em>}
              </button>
            ))}
          </div>

          <div className={s.panel} inert={!expanded}>
            <div key={tab} className={s.panelBody} id="studio-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
              {tab === 'colors' && (
                <ColorsPanel
                  palette={palette}
                  locks={locks}
                  selected={selected}
                  onSelect={setSelected}
                  onRoleChange={updateRole}
                  onToggleLock={(role) => dispatch({ type: 'lock', role })}
                  onCopy={copy}
                  spotlight={spotlight}
                  onSpotlight={setSpotlight}
                />
              )}
              {tab === 'fonts' && <FontsPanel typographyId={palette.typography?.id} onChange={setTypography} />}
              {tab === 'templates' && <TemplatesPanel onUseTemplate={templateActions.useTemplate} onRandom={templateActions.random} />}
              {tab === 'generate' && <GeneratePanel locks={locks} onApply={apply} onShuffle={shuffle} />}
              {tab === 'checks' && <ChecksPanel palette={palette} locks={locks} onFix={fix} />}
              {tab === 'library' && (
                <LibraryPanel
                  library={library}
                  currentId={palette.id}
                  onOpen={libraryActions.open}
                  onRename={libraryActions.rename}
                  onDuplicate={libraryActions.duplicate}
                  onDelete={setDeleting}
                  onFavorite={libraryActions.favorite}
                />
              )}
              {tab === 'export' && <ExportPanel palette={palette} onCopy={copy} />}
            </div>
          </div>

          <button
            type="button"
            className={s.panelHandle}
            onClick={() => showPanel(!expanded)}
            aria-expanded={expanded}
            aria-controls="studio-panel"
            aria-label={expanded ? 'Hide panel' : 'Show panel'}
            title={expanded ? 'Hide panel' : 'Show panel'}
          >
            <Icon name={expanded ? 'chevronLeft' : 'chevronRight'} size={16} strokeWidth={2.4} />
          </button>
        </aside>

        <PreviewStage palette={palette} view={view} onView={setView} viewport={viewport} onViewport={setViewport} spotlight={spotlight} onSpotlight={setSpotlight} />
      </div>

      {/* ---------- Dialogs ---------- */}
      <Dialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        title="Save your changes first?"
        description={`“${palette.name}” has unsaved changes. If you continue without saving, they stay in your undo history for this session.`}
        size="sm"
      >
        <div className={s.dialogActions}>
          <button type="button" className="btn btn-dark" onClick={() => confirmSwitch(true)}>
            Save and continue
          </button>
          <button type="button" className="btn btn-light" onClick={() => confirmSwitch(false)}>
            Continue without saving
          </button>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Delete this palette?"
        description={deleting ? `“${deleting.name}” will be removed from your library. This can’t be undone.` : ''}
        size="sm"
      >
        <div className={s.dialogActions}>
          <button type="button" className={`btn ${s.dangerSolid}`} onClick={confirmDelete}>
            <Icon name="trash" size={14} /> Delete palette
          </button>
          <button type="button" className="btn btn-light" onClick={() => setDeleting(null)}>
            Cancel
          </button>
        </div>
      </Dialog>
    </div>
  );
}
