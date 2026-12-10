'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthPrompt from '@/components/auth/AuthPrompt';
import DashboardPreview from '@/components/preview/DashboardPreview';
import WebsitePreview from '@/components/preview/WebsitePreview';
import kit from '@/components/preview/kit.module.css';
import { useAuth } from '@/components/providers/AuthProvider';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { VISION_MODES, visionFilter } from '@/components/ui/VisionFilters';
import { FEATURED_PALETTES } from '@/data/palettes';
import { normalizeHex } from '@/lib/color';
import { copyText } from '@/lib/export';
import { shufflePalette } from '@/lib/generate';
import { ROLES, deriveTokens, themeVars } from '@/lib/palette';
import { stashHandoff } from '@/lib/services/palettes';
import { playChime } from '@/lib/sound';
import { usePlayground } from './PlaygroundPalette';
import PlaygroundSpecs from './PlaygroundSpecs';
import s from './Playground.module.css';

const VIEWS = [
  { id: 'website', label: 'Website', icon: 'monitor', url: 'fieldwork.app' },
  { id: 'dashboard', label: 'Dashboard', icon: 'chart', url: 'app.fieldwork.app/overview' },
];

const TOOLS = [
  { intent: 'generate', icon: 'sparkle', label: 'AI suggestions', detail: 'Palettes from a one-line brief' },
  { intent: 'scales', icon: 'droplet', label: 'Tonal scales', detail: '11-step OKLCH ramps for every color' },
];

const STRIP = ['primary', 'secondary', 'accent', 'foreground', 'background'];

/**
 * Guest playground: presets, basic color editing and live previews are open to
 * everyone. Advanced tools ask for an account and carry the palette into the Studio.
 */
export default function Playground() {
  const { palette, presetIndex, selectPreset, updateRole, applyPalette } = usePlayground();
  const { status } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [view, setView] = useState('website');
  const [vision, setVision] = useState('none');
  const [intent, setIntent] = useState(null);
  const signedIn = status === 'authenticated';

  const tokens = useMemo(() => deriveTokens(palette), [palette]);
  const vars = useMemo(() => themeVars(palette), [palette]);
  const active = VIEWS.find((v) => v.id === view);
  const visionLabel = VISION_MODES.find((m) => m.id === vision)?.label;

  const gate = (next) => {
    if (signedIn) {
      stashHandoff(palette, next);
      router.push('/studio');
      return;
    }
    setIntent(next);
  };

  const copyHex = async (hex, label) => {
    await copyText(hex.toUpperCase());
    toast(`Copied ${label} ${hex.toUpperCase()}`, { color: hex });
    playChime(880, 'sine', 0.14);
  };

  const randomize = () => {
    applyPalette({ ...shufflePalette(palette), name: 'Shuffled mix', source: 'random' });
    playChime(620 + Math.random() * 150, 'triangle', 0.14);
  };

  return (
    <section className={s.section} id="playground" aria-label="Color playground">
      <div className="wrap">
        <div className={s.shell}>
          {/* ---------- Presets ---------- */}
          <div className={s.presets}>
            <div className={s.railHead}>
              <span className={s.railLabel}>Start from</span>
              <button type="button" className={s.textBtn} onClick={randomize}>
                <Icon name="shuffle" size={13} /> Shuffle
              </button>
            </div>
            <div className={s.presetList}>
              {FEATURED_PALETTES.map((entry, i) => (
                <button key={entry.id} type="button" className={s.preset} aria-pressed={presetIndex === i} onClick={() => selectPreset(i)}>
                  <span className={s.presetStrip} aria-hidden="true">
                    {STRIP.map((role) => (
                      <span key={role} style={{ background: entry.colors[role] }} />
                    ))}
                  </span>
                  {entry.name}
                </button>
              ))}
            </div>
            <p className={s.tip}>
              Press <kbd className={s.kbd}>Space</kbd> anywhere outside a field to cycle presets.
            </p>
          </div>

          {/* ---------- Roles + locked tools ---------- */}
          <div className={s.colors}>
            <div className={s.railHead}>
              <span className={s.railLabel}>Colors</span>
              <span className={s.paletteName} title={palette.name}>
                {palette.name}
              </span>
            </div>
            <div className={s.roles}>
              {ROLES.map((role) => (
                <RoleRow key={role.key} role={role} hex={palette.colors[role.key].hex} onChange={updateRole} onCopy={copyHex} />
              ))}
            </div>

            <div className={s.tools}>
              <span className={s.railLabel}>
                Studio tools {!signedIn && <Icon name="lock" size={11} />}
              </span>
              {TOOLS.map((tool) => (
                <button key={tool.intent} type="button" className={s.tool} onClick={() => gate(tool.intent)}>
                  <span className={s.toolIcon}>
                    <Icon name={tool.icon} size={16} />
                  </span>
                  <span className={s.toolText}>
                    <strong>{tool.label}</strong>
                    <span>{tool.detail}</span>
                  </span>
                  <Icon name={signedIn ? 'arrowRight' : 'lock'} size={14} className={s.toolLock} />
                </button>
              ))}
            </div>
          </div>

          {/* ---------- Live preview ---------- */}
          <div className={s.stage}>
            <div className={s.stageBar}>
              <div className={s.tabs} role="tablist" aria-label="Preview type">
                {VIEWS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    id={`pg-tab-${v.id}`}
                    aria-selected={view === v.id}
                    aria-controls="pg-preview"
                    className={s.tab}
                    onClick={() => {
                      setView(v.id);
                      playChime(580, 'triangle', 0.08);
                    }}
                  >
                    <Icon name={v.icon} size={14} /> {v.label}
                  </button>
                ))}
              </div>
              <div className={s.stageActions}>
                <button type="button" className="btn btn-light btn-sm" onClick={() => gate('save')}>
                  <Icon name="bookmark" size={14} /> Save palette
                </button>
                <button type="button" className="btn btn-dark btn-sm" onClick={() => gate('studio')}>
                  Open in Studio <Icon name="arrowRight" size={14} />
                </button>
              </div>
            </div>

            <div className={s.browser}>
              <div className={s.chrome}>
                <span className={s.dots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className={s.url}>
                  <Icon name="lock" size={11} /> {active.url}
                </span>
                {vision !== 'none' ? (
                  <button type="button" className={s.simBadge} onClick={() => setVision('none')} title="Back to normal vision">
                    <Icon name="eye" size={12} /> {visionLabel} <Icon name="x" size={11} />
                  </button>
                ) : (
                  <span className={s.chromeSpacer} aria-hidden="true" />
                )}
              </div>
              <div
                key={view}
                id="pg-preview"
                role="tabpanel"
                aria-labelledby={`pg-tab-${view}`}
                tabIndex={0}
                className={`${kit.scope} ${s.viewport}`}
                style={{ ...vars, filter: visionFilter(vision) }}
                data-preview-scroll=""
              >
                {view === 'website' ? <WebsitePreview /> : <DashboardPreview tokens={tokens} />}
              </div>
            </div>
          </div>
        </div>

        <PlaygroundSpecs palette={palette} vision={vision} onVision={setVision} onFix={() => gate('fix')} />
      </div>

      {intent && <AuthPrompt intent={intent} palette={palette} onClose={() => setIntent(null)} />}
    </section>
  );
}

function RoleRow({ role, hex, onChange, onCopy }) {
  const [draft, setDraft] = useState(null);

  const apply = (value) => {
    const next = normalizeHex(value);
    if (next && next !== hex) onChange(role.key, next);
  };

  return (
    <div className={s.role}>
      <label className={s.swatch} style={{ background: hex }} title={`Pick ${role.label.toLowerCase()} color`}>
        <input type="color" value={hex} onChange={(e) => onChange(role.key, e.target.value)} aria-label={`${role.label} color picker`} />
      </label>
      <span className={s.roleText}>
        <span className={s.roleName}>{role.label}</span>
        <span className={s.roleHint} title={role.hint}>
          {role.hint}
        </span>
      </span>
      <input
        className={s.hex}
        value={draft ?? hex.toUpperCase()}
        spellCheck={false}
        autoComplete="off"
        maxLength={7}
        aria-label={`${role.label} hex value`}
        aria-invalid={draft !== null && !normalizeHex(draft)}
        onChange={(e) => {
          const value = e.target.value;
          setDraft(value);
          if (value.replace('#', '').length === 6) apply(value);
        }}
        onBlur={() => {
          if (draft !== null) apply(draft);
          setDraft(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur();
          if (e.key === 'Escape') setDraft(null);
        }}
      />
      <button type="button" className={s.copy} onClick={() => onCopy(hex, role.label)} aria-label={`Copy ${role.label} hex`} title="Copy HEX">
        <Icon name="copy" size={14} />
      </button>
    </div>
  );
}
