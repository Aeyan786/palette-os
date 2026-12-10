/**
 * Curated palette library.
 *  - `featured` palettes drive the landing page (hero carousel, prompt bar, playground presets)
 *    and are the original Palette OS combinations mapped onto the 7 UI roles.
 *  - `tags` + `rationale` power the mock AI suggestion engine and Studio templates.
 * Order of colors: primary, secondary, background, foreground, accent, border, muted.
 */
const p = (id, name, [primary, secondary, background, foreground, accent, border, muted], meta) => ({
  id,
  name,
  colors: { primary, secondary, background, foreground, accent, border, muted },
  ...meta,
});

export const PALETTE_LIBRARY = [
  // ---- Original landing combinations ------------------------------------------------
  p('cyber-aurora', 'Cyber Aurora', ['#6d4cff', '#14b88a', '#f3f7ff', '#1c1938', '#ffb938', '#d6dcec', '#e6ecf8'], {
    featured: true,
    prompt: 'Design an accessible cyberpunk neon palette for mobile apps',
    tags: ['tech', 'neon', 'mobile', 'app', 'cyberpunk', 'playful', 'startup', 'violet', 'purple'],
    rationale: 'Electric violet carries the brand, emerald handles success and secondary actions, and a warm gold accent gives notifications somewhere to pop against the cool glacier canvas.',
  }),
  p('coral-cobalt', 'Hyper Coral & Cobalt', ['#d63130', '#5b4bd8', '#fff7f2', '#1e2f6e', '#ffaa00', '#f1dccf', '#fbebe1'], {
    featured: true,
    prompt: 'Calibrated luxury editorial brand with vibrant coral and azure',
    tags: ['editorial', 'magazine', 'media', 'coral', 'bold', 'publishing', 'blog', 'warm'],
    rationale: 'Coral leads with energy, cobalt navy body text keeps long reads calm, and the warm mist canvas makes the whole page feel printed rather than lit.',
  }),
  p('solar-obsidian', 'Solar Flare & Obsidian', ['#ff5147', '#3aa0ff', '#121217', '#f6f3ec', '#ffd60a', '#2b2b34', '#1b1b22'], {
    featured: true,
    prompt: 'High-contrast fintech interface with vermilion and pure obsidian',
    tags: ['fintech', 'trading', 'dark', 'bold', 'crypto', 'finance', 'high-contrast', 'night'],
    rationale: 'Obsidian surfaces let vermilion and cyan read as clear up/down signals, while marigold is reserved for alerts so it never competes with data.',
  }),
  p('orchid-lagoon', 'Neon Orchid & Lagoon', ['#d65cf5', '#22a6b3', '#130f40', '#fff5eb', '#f0932b', '#2c2866', '#1c1853'], {
    featured: true,
    prompt: 'Futuristic AI analytics dashboard with radiant orchid and teal',
    tags: ['ai', 'analytics', 'futuristic', 'dark', 'data', 'dashboard', 'space', 'purple'],
    rationale: 'A deep midnight base gives orchid and lagoon teal room to glow as two distinct data series; tangerine stays the single warm call-out.',
  }),
  p('emerald-botanic', 'Emerald Botanic', ['#008259', '#7cc4a4', '#f3fbf7', '#0b3b2e', '#f59e0b', '#cfe6da', '#e3f2ea'], {
    featured: true,
    prompt: 'Organic SaaS platform with deep botanical emerald and amber highlights',
    tags: ['organic', 'eco', 'green', 'nature', 'wellness', 'sustainability', 'saas', 'plant'],
    rationale: 'Botanical emerald signals growth and trust, a soft sage supports it in charts, and amber highlights read like sunlight on leaves.',
  }),

  // ---- Brief-matched library -------------------------------------------------------
  p('quiet-ledger', 'Quiet Ledger', ['#4f46e5', '#0ea5e9', '#f7f8fa', '#111827', '#f97316', '#e2e5eb', '#eef0f4'], {
    tags: ['saas', 'dashboard', 'b2b', 'productivity', 'modern', 'startup', 'tech', 'software', 'admin', 'crm'],
    rationale: 'Indigo primary with a sky-blue secondary is a proven pairing for dense product UI; one orange accent keeps calls-to-action obvious.',
  }),
  p('midnight-console', 'Midnight Console', ['#6c8cff', '#2dd4a7', '#0e1116', '#e7ecf2', '#f5b44a', '#262c36', '#161a21'], {
    tags: ['dark', 'dashboard', 'developer', 'devtools', 'saas', 'analytics', 'code', 'monitoring', 'night'],
    rationale: 'Low-glare charcoal surfaces for long sessions, a periwinkle primary that stays legible on dark, and mint for healthy states.',
  }),
  p('maison-noir', 'Maison Noir', ['#211d1a', '#b08d57', '#f8f5f0', '#1a1714', '#8c2f39', '#e4dccf', '#efe9df'], {
    tags: ['luxury', 'fashion', 'premium', 'elegant', 'boutique', 'jewelry', 'high-end', 'couture', 'gold'],
    rationale: 'Near-black and ivory do the heavy lifting like a fashion house lookbook; antique gold and a single burgundy accent add restraint, not noise.',
  }),
  p('atelier-rouge', 'Atelier Rouge', ['#7a1f2b', '#c9a27e', '#fbf7f4', '#2b1b17', '#d4a537', '#eadfd6', '#f3eae3'], {
    tags: ['luxury', 'beauty', 'cosmetics', 'wine', 'fashion', 'perfume', 'romantic', 'red'],
    rationale: 'Oxblood primary feels considered and expensive; camel and soft gold keep it warm without tipping into gaudy.',
  }),
  p('paper-ink', 'Paper & Ink', ['#1c1c1a', '#8a8a84', '#fafaf7', '#1c1c1a', '#e4572e', '#e6e6e0', '#f0f0eb'], {
    tags: ['minimal', 'minimalist', 'portfolio', 'personal', 'photography', 'clean', 'simple', 'writer', 'blog', 'monochrome'],
    rationale: 'Ink on paper lets the work be the color. A single vermilion accent marks links and the one action that matters.',
  }),
  p('gallery-stone', 'Gallery Stone', ['#3d5a80', '#98a6b4', '#f4f2ee', '#23211e', '#c08552', '#ddd8cf', '#eae6df'], {
    tags: ['minimal', 'architecture', 'portfolio', 'studio', 'calm', 'interior', 'gallery', 'museum'],
    rationale: 'Warm stone neutrals with a dusty slate-blue primary feel like a gallery wall; the copper accent is used sparingly for emphasis.',
  }),
  p('clinic-clear', 'Clinic Clear', ['#0b7285', '#4fb3bf', '#f5fafc', '#0f2b3a', '#e8734f', '#d6e7ee', '#e7f2f6'], {
    tags: ['healthcare', 'medical', 'clinic', 'health', 'hospital', 'trust', 'care', 'pharmacy', 'doctor', 'telehealth'],
    rationale: 'Clinical teal reads trustworthy without feeling cold; a warm coral accent humanises appointment and booking actions.',
  }),
  p('care-lavender', 'Care Lavender', ['#5b5bd6', '#5fb894', '#f8f7fc', '#1f1d36', '#f2a65a', '#e3e1f2', '#efedf8'], {
    tags: ['mental', 'therapy', 'wellness', 'calm', 'care', 'meditation', 'health', 'soft', 'mindfulness'],
    rationale: 'Soft periwinkle and sage lower the visual temperature for sensitive topics while keeping strong text contrast.',
  }),
  p('studio-riot', 'Studio Riot', ['#d53600', '#2d2ae0', '#fff8ec', '#121212', '#f7d046', '#eadfc8', '#f6eddb'], {
    tags: ['creative', 'agency', 'bold', 'playful', 'studio', 'design', 'art', 'music', 'events', 'branding'],
    rationale: 'A loud orange-red and electric blue clash on purpose, held together by a cream canvas and true black type — confident agency energy.',
  }),
  p('neon-night', 'Neon Night', ['#c6f432', '#8c5ef8', '#0b0b0f', '#f5f3ff', '#ff3d81', '#23232e', '#15151c'], {
    tags: ['gaming', 'nightlife', 'music', 'bold', 'dark', 'esports', 'creative', 'festival', 'neon'],
    rationale: 'Acid lime on near-black is built to be seen across a room; violet and hot pink give secondary content their own lane.',
  }),
  p('harbor-fintech', 'Harbor', ['#0a5bd3', '#12b886', '#f6f8fb', '#0b1b33', '#f59f00', '#dce3ee', '#ecf1f7'], {
    tags: ['fintech', 'banking', 'finance', 'trust', 'insurance', 'payments', 'accounting', 'money', 'blue'],
    rationale: 'Deep reliable blue for primary actions, green reserved for gains and confirmations, amber for anything that needs review.',
  }),
  p('sunday-kitchen', 'Sunday Kitchen', ['#c43d00', '#5c940d', '#fff9f2', '#2a1e17', '#fab005', '#f0e0cf', '#f8ede1'], {
    tags: ['food', 'restaurant', 'cafe', 'recipe', 'bakery', 'warm', 'delivery', 'cooking', 'coffee'],
    rationale: 'Paprika and herb green are appetite colors; the cream canvas and espresso text feel like a menu card.',
  }),
  p('little-explorers', 'Little Explorers', ['#2f6fe4', '#ef5d86', '#fffdf6', '#1e2a44', '#facc15', '#ede7d3', '#f6f1e2'], {
    tags: ['kids', 'education', 'learning', 'school', 'playful', 'children', 'edtech', 'course', 'fun'],
    rationale: 'Primary-school blue, bubblegum pink and sunny yellow are cheerful but still meet contrast on a soft paper background.',
  }),
  p('coastal-calm', 'Coastal Calm', ['#0f766e', '#f4a259', '#f7faf9', '#12312f', '#e76f51', '#d9e6e3', '#eaf2f0'], {
    tags: ['travel', 'hotel', 'hospitality', 'ocean', 'beach', 'tourism', 'resort', 'booking', 'summer'],
    rationale: 'Sea-glass teal with sandy apricot and a terracotta accent — relaxed, sunny and still clear for booking flows.',
  }),
  p('forest-floor', 'Forest Floor', ['#2f5d3a', '#a3b18a', '#f5f3ec', '#1f2a1f', '#d08c2e', '#dcd8c8', '#eae6d9'], {
    tags: ['outdoor', 'eco', 'sustainability', 'nature', 'organic', 'farm', 'garden', 'adventure', 'hiking'],
    rationale: 'Moss and lichen greens on an oat canvas feel grounded; ochre is the only warm note, used for calls to action.',
  }),
];

export const FEATURED_PALETTES = PALETTE_LIBRARY.filter((item) => item.featured);

/** Example briefs surfaced in the AI suggestion UI. */
export const EXAMPLE_BRIEFS = [
  'Modern SaaS dashboard',
  'Luxury fashion brand',
  'Minimalist portfolio',
  'Healthcare website',
  'Creative agency',
  'Dark fintech trading app',
];
