'use client';

import { useMemo } from 'react';
import DashboardPreview from '@/components/preview/DashboardPreview';
import kit from '@/components/preview/kit.module.css';
import WebsitePreview from '@/components/preview/WebsitePreview';
import Icon from '@/components/ui/Icon';
import { typographyVars } from '@/lib/fonts';
import { ROLES, deriveTokens, themeVars } from '@/lib/palette';
import s from './Studio.module.css';

export const PREVIEWS = [
  { id: 'website', label: 'Website', icon: 'monitor' },
  { id: 'dashboard', label: 'Dashboard', icon: 'chart' },
];

/** Live preview of the palette and fonts: a website or a dashboard, at desktop or mobile width. Scroll only. */
export default function PreviewStage({ palette, view, onView, viewport, onViewport, spotlight, onSpotlight }) {
  const tokens = useMemo(() => deriveTokens(palette), [palette]);
  const vars = useMemo(() => ({ ...themeVars(palette, { spotlight }), ...typographyVars(palette.typography) }), [palette, spotlight]);
  const typographyId = palette.typography?.id;
  const spotLabel = ROLES.find((r) => r.key === spotlight)?.label;

  return (
    <section className={s.stage} aria-label="Live preview">
      <div className={s.stageBar}>
        <div className={s.segmented} role="tablist" aria-label="Preview">
          {PREVIEWS.map((p) => (
            <button key={p.id} type="button" role="tab" id={`stage-tab-${p.id}`} aria-selected={view === p.id} aria-controls="stage-preview" className={s.segment} onClick={() => onView(p.id)}>
              <Icon name={p.icon} size={14} />
              <span>{p.label}</span>
            </button>
          ))}
        </div>

        <div className={s.stageTools}>
          {spotlight && (
            <button type="button" className={s.spotChip} onClick={() => onSpotlight(null)} title="Stop highlighting">
              <Icon name="target" size={13} /> {spotLabel} highlighted <Icon name="x" size={12} />
            </button>
          )}
          <div className={s.segmented} role="group" aria-label="Viewport">
            <button type="button" className={s.segment} aria-pressed={viewport === 'desktop'} onClick={() => onViewport('desktop')} aria-label="Desktop width" title="Desktop">
              <Icon name="monitor" size={14} />
            </button>
            <button type="button" className={s.segment} aria-pressed={viewport === 'mobile'} onClick={() => onViewport('mobile')} aria-label="Mobile width" title="Mobile (390px)">
              <Icon name="phone" size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className={`${s.frameWrap} ${viewport === 'mobile' ? s.frameMobile : ''}`}>
        <div
          key={view}
          id="stage-preview"
          role="tabpanel"
          aria-labelledby={`stage-tab-${view}`}
          tabIndex={0}
          className={`${kit.scope} ${s.frame}`}
          style={vars}
          data-preview-scroll=""
          data-typography={typographyId || undefined}
        >
          {view === 'website' ? <WebsitePreview /> : <DashboardPreview tokens={tokens} />}
        </div>
      </div>
    </section>
  );
}
