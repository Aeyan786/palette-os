/** Plan content for the Plan page. Billing isn't connected in this preview build. */
export const PLANS = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'For trying ideas and small projects.',
    price: '$0',
    period: 'forever',
    cta: 'Start for free',
    href: '/signup',
    perks: ['5 saved palettes', 'Live website & dashboard previews', 'WCAG 2.2 contrast checks', 'CSS variable export'],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'For designers who ship color every week.',
    price: '$79',
    period: 'per month',
    cta: 'Get started with Pro',
    href: '/signup?plan=pro',
    featured: true,
    perks: [
      'Unlimited palettes',
      'Brief-based palette suggestions',
      'WCAG 2.2 + APCA audits with one-click fixes',
      'Font pairings in previews & exports',
      'Tailwind, JSON & design-token exports',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    tagline: 'For design-system teams and agencies.',
    price: '$249',
    period: 'per month',
    cta: 'Get started with Enterprise',
    href: '/signup?plan=enterprise',
    perks: ['Everything in Pro', 'Multi-brand palettes', 'Shared team palette library', 'Compliance reporting for WCAG / APCA', 'Priority support'],
  },
];

export const TILES = [
  { src: '/assets/pricing_pink.jpg', alt: 'Pink silk fluid waves', caption: 'Real interface previews for every palette you try.' },
  { src: '/assets/pricing_drop.jpg', alt: 'Lavender ripple droplet', caption: 'Live WCAG contrast checks while you edit.' },
  { src: '/assets/pricing_lime.jpg', alt: 'Lime green silky cloth', caption: '20 curated templates to start from.' },
  { src: '/assets/pricing_spheres.jpg', alt: 'Electric blue floating glass spheres', caption: 'CSS variable export, ready to paste.' },
];

/** true = included, false = not included, string = limit. Columns: free, pro, enterprise. */
export const COMPARE = [
  {
    group: 'Palettes',
    rows: [
      ['Saved palettes', '5', 'Unlimited', 'Unlimited'],
      ['Curated templates', true, true, true],
      ['Brief-based suggestions', false, true, true],
      ['Tonal scales', false, true, true],
    ],
  },
  {
    group: 'Accessibility',
    rows: [
      ['WCAG 2.2 contrast checks', true, true, true],
      ['Color-blindness simulation', true, true, true],
      ['APCA scores & one-click fixes', false, true, true],
      ['Compliance reporting', false, false, true],
    ],
  },
  {
    group: 'Previews & type',
    rows: [
      ['Website & dashboard previews', true, true, true],
      ['Desktop & mobile preview widths', true, true, true],
      ['Font pairings in previews & exports', false, true, true],
    ],
  },
  {
    group: 'Export & team',
    rows: [
      ['CSS variables', true, true, true],
      ['Tailwind, JSON & design tokens', false, true, true],
      ['Multi-brand palettes', false, false, true],
      ['Shared team library', false, false, true],
      ['Priority support', false, false, true],
    ],
  },
];

export const FAQ = [
  {
    q: 'Do I need an account to try Palette OS?',
    a: 'No. Templates, Colors and Fonts are open to everyone: browse palettes, edit colors on a live interface, check contrast and copy tokens without signing up. You need an account to save palettes and to use the Studio.',
  },
  {
    q: 'What happens to the palette I built before signing up?',
    a: 'It comes with you. When you open a locked tool and then sign up or sign in, the palette you were working on (or the font pairing you picked) opens in the Studio.',
  },
  {
    q: 'Which export formats are included?',
    a: 'Every plan exports CSS custom properties. Pro and Enterprise add a Tailwind CSS v4 theme, JSON and W3C design tokens, with derived hover, foreground and ring tokens and your font pairing.',
  },
  {
    q: 'How do the contrast checks work?',
    a: 'Each text pairing is scored with the WCAG 2.2 contrast ratio and the APCA lightness contrast. A one-click fix adjusts the failing color’s OKLCH lightness until the pair passes, keeping its hue.',
  },
  {
    q: 'Can I change plans later?',
    a: 'Yes. Plans are month to month, so you can move up or down when your needs change.',
  },
  {
    q: 'Is billing live?',
    a: 'Not yet. This is a preview build: accounts are simulated and stored in your browser, no payment is taken, and every account can use every Studio feature while plans are finalised.',
  },
];
