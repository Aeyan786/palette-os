'use client';

import Icon from '@/components/ui/Icon';
import { tonalScale, toRgbaString } from '@/lib/color';
import { ROLES } from '@/lib/palette';
import ColorPicker from './ColorPicker';
import s from './Panels.module.css';

/** Role list with an accordion editor for the selected role. A locked role is read-only. */
export default function ColorsPanel({ palette, locks, selected, onSelect, onRoleChange, onToggleLock, onCopy, spotlight, onSpotlight }) {
  return (
    <div className={s.stack}>
      <ul className={s.roleList}>
        {ROLES.map((role) => {
          const { hex, alpha } = palette.colors[role.key];
          const open = selected === role.key;
          const locked = Boolean(locks[role.key]);
          return (
            <li key={role.key} className={`${s.roleItem} ${open ? s.roleOpen : ''}`}>
              <div className={s.roleRow}>
                <button type="button" className={s.roleHead} aria-expanded={open} aria-controls={`role-${role.key}`} onClick={() => onSelect(open ? null : role.key)}>
                  <span className={s.roleSwatch}>
                    <span style={{ background: toRgbaString(hex, alpha) }} />
                  </span>
                  <span className={s.roleMeta}>
                    <strong>{role.label}</strong>
                    <span className={s.mono}>
                      {hex.toUpperCase()}
                      {alpha < 1 && <em> · {Math.round(alpha * 100)}%</em>}
                    </span>
                  </span>
                  <Icon name="chevronDown" size={16} className={s.chevron} />
                </button>
                <button
                  type="button"
                  className={s.iconBtn}
                  aria-pressed={locked}
                  onClick={() => onToggleLock(role.key)}
                  aria-label={`${locked ? 'Unlock' : 'Lock'} ${role.label}`}
                  title={locked ? 'Locked: this color won’t change' : 'Lock this color'}
                >
                  <Icon name={locked ? 'lock' : 'unlock'} size={15} />
                </button>
                <button type="button" className={s.iconBtn} onClick={() => onCopy(hex.toUpperCase(), role.label)} aria-label={`Copy ${role.label} hex`} title="Copy HEX">
                  <Icon name="copy" size={15} />
                </button>
              </div>

              {open && (
                <div className={s.roleEditor} id={`role-${role.key}`}>
                  {locked && (
                    <div className={s.lockedNote}>
                      <Icon name="lock" size={14} />
                      <span>Locked</span>
                      <button type="button" className={s.chipBtn} onClick={() => onToggleLock(role.key)}>
                        <Icon name="unlock" size={13} /> Unlock to edit
                      </button>
                    </div>
                  )}
                  <div className={locked ? s.lockedArea : s.editArea} inert={locked}>
                    <ColorPicker hex={hex} alpha={alpha} label={role.label} onChange={(patch, key) => onRoleChange(role.key, patch, key)} />

                    <div className={s.subsection}>
                      <span className={s.subLabel}>Tonal scale</span>
                      <div className={s.scale}>
                        {tonalScale(hex).map((step) => (
                          <button
                            key={step.step}
                            type="button"
                            className={`${s.scaleStep} ${step.isBase ? s.scaleBase : ''}`}
                            style={{ background: step.hex }}
                            title={`${step.step} · ${step.hex.toUpperCase()}`}
                            aria-label={`Use ${role.label} ${step.step}, ${step.hex}`}
                            onClick={() => onRoleChange(role.key, { hex: step.hex }, null)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={s.roleActions}>
                    <button
                      type="button"
                      className={`${s.chipBtn} ${spotlight === role.key ? s.chipActive : ''}`}
                      aria-pressed={spotlight === role.key}
                      onClick={() => onSpotlight(spotlight === role.key ? null : role.key)}
                    >
                      <Icon name="target" size={14} /> {spotlight === role.key ? 'Hide usage' : 'Show where it’s used'}
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
