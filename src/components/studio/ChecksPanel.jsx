'use client';

import { useMemo } from 'react';
import Icon from '@/components/ui/Icon';
import { apcaContrast, fixContrast, wcagGrade } from '@/lib/color';
import { contrastChecks, ROLES } from '@/lib/palette';
import s from './Panels.module.css';

/** WCAG 2.2 + APCA checks with one-click OKLCH lightness fixes (not offered for locked colors). */
export default function ChecksPanel({ palette, locks, onFix }) {
  const checks = useMemo(() => contrastChecks(palette), [palette]);
  const required = checks.filter((c) => !c.advisory);
  const passing = required.filter((c) => c.ratio >= c.min).length;

  return (
    <div className={s.stack}>
      <div className={`${s.summary} ${passing === required.length ? s.summaryOk : s.summaryWarn}`}>
        <Icon name={passing === required.length ? 'shield' : 'alert'} size={18} />
        <div>
          <strong>
            {passing} of {required.length} text pairings pass WCAG 2.2 AA
          </strong>
        </div>
      </div>

      <ul className={s.checkList}>
        {checks.map((c) => {
          const pass = c.ratio >= c.min;
          const grade = wcagGrade(c.ratio);
          const lc = Math.abs(apcaContrast(c.fg, c.bg));
          const fixed = !pass && c.fix ? fixContrast(palette.colors[c.fix.role].hex, c.fix.against, c.min) : null;
          return (
            <li key={c.id} className={s.check}>
              <span className={s.checkSample} style={{ background: c.bg, color: c.fg }} aria-hidden="true">
                Aa
              </span>
              <div className={s.checkMeta}>
                <strong>
                  {c.label}
                  {c.advisory && <span className={s.advisoryTag}>3:1 graphics</span>}
                </strong>
              </div>
              <div className={s.checkScore}>
                <span className={s.ratio}>{c.ratio.toFixed(2)}:1</span>
                <span className={`${s.grade} ${pass ? s.gradePass : c.advisory ? s.gradeWarn : s.gradeFail}`}>
                  <Icon name={pass ? 'check' : 'alert'} size={11} strokeWidth={2.5} />
                  {c.advisory ? (pass ? 'Pass' : 'Below 3:1') : grade.label}
                </span>
                <span className={s.apca} title="APCA lightness contrast (Lc). 60+ suits body text, 45+ large text.">
                  APCA Lc {lc.toFixed(0)}
                </span>
              </div>
              {fixed &&
                (locks[c.fix.role] ? (
                  <span className={s.fixLocked}>
                    <Icon name="lock" size={12} /> {ROLES.find((r) => r.key === c.fix.role).label} is locked
                  </span>
                ) : (
                  <button type="button" className={s.fixBtn} onClick={() => onFix(c.fix.role, fixed, c.label)} title={`Set ${c.fix.role} to ${fixed.toUpperCase()}`}>
                    <Icon name="wand" size={13} /> Fix
                    <span style={{ background: fixed }} />
                  </button>
                ))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
