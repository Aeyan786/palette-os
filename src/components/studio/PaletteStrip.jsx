import { ROLE_KEYS } from '@/lib/palette';
import s from './Panels.module.css';

/** Seven-role color strip. Accepts stored palettes ({ hex }) and templates (plain hex strings). */
export default function PaletteStrip({ colors, tall = false }) {
  return (
    <span className={`${s.strip} ${tall ? s.stripTall : ''}`} aria-hidden="true">
      {ROLE_KEYS.map((role) => (
        <span key={role} style={{ background: typeof colors[role] === 'string' ? colors[role] : colors[role].hex }} />
      ))}
    </span>
  );
}
