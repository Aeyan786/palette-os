/**
 * SVG color-vision-deficiency matrices, referenced with `filter: url(#cb-prot)` etc.
 * Rendered once in the root layout.
 */
export const VISION_MODES = [
  { id: 'none', label: 'Normal' },
  { id: 'cb-prot', label: 'Protanopia' },
  { id: 'cb-deut', label: 'Deuteranopia' },
  { id: 'cb-trit', label: 'Tritanopia' },
  { id: 'cb-mono', label: 'Achromatopsia' },
];

export const visionFilter = (id) => (id && id !== 'none' ? `url(#${id})` : undefined);

export default function VisionFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="cb-prot">
        <feColorMatrix type="matrix" values="0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0" />
      </filter>
      <filter id="cb-deut">
        <feColorMatrix type="matrix" values="0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0" />
      </filter>
      <filter id="cb-trit">
        <feColorMatrix type="matrix" values="0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0" />
      </filter>
      <filter id="cb-mono">
        <feColorMatrix type="matrix" values="0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0" />
      </filter>
    </svg>
  );
}
