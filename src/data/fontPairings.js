/**
 * Curated heading / body font pairings (Google Fonts).
 *
 * Plain data only, so the palette model, storage and exports can use it on any
 * runtime. The fonts themselves are loaded by `src/lib/fonts.js` (next/font) on the
 * pages that render them: the Fonts page and the Studio previews.
 *
 * `query` is the Google Fonts css2 `family=` parameter used in exported CSS.
 * `featured` pairings are the curated set on the Fonts page; the Studio lists them all.
 */
export const FONT_PAIRINGS = [
  {
    id: 'editorial',
    name: 'Editorial',
    featured: true,
    mood: 'Magazines, blogs and publishing',
    heading: { family: 'Playfair Display', fallback: 'serif', weight: 700, query: 'Playfair+Display:wght@400..900' },
    body: { family: 'Source Sans 3', fallback: 'sans-serif', query: 'Source+Sans+3:wght@200..900' },
    why: 'High-contrast didone headlines feel like a printed cover; Source Sans keeps long paragraphs calm and open.',
  },
  {
    id: 'product',
    name: 'Product UI',
    featured: true,
    mood: 'SaaS, dashboards and developer tools',
    heading: { family: 'Space Grotesk', fallback: 'sans-serif', weight: 600, query: 'Space+Grotesk:wght@300..700' },
    body: { family: 'Inter', fallback: 'sans-serif', query: 'Inter:wght@100..900' },
    why: 'Space Grotesk adds character to titles and numbers; Inter was drawn for screens and stays legible at 12px.',
  },
  {
    id: 'modern-classic',
    name: 'Modern classic',
    featured: true,
    mood: 'Agencies, portfolios and studios',
    heading: { family: 'DM Serif Display', fallback: 'serif', weight: 400, query: 'DM+Serif+Display' },
    body: { family: 'DM Sans', fallback: 'sans-serif', query: 'DM+Sans:wght@100..1000' },
    why: 'Two members of the same superfamily, so proportions match while the serif headings bring contrast.',
  },
  {
    id: 'crafted',
    name: 'Warm & crafted',
    featured: true,
    mood: 'Food, lifestyle and wellness',
    heading: { family: 'Fraunces', fallback: 'serif', weight: 600, query: 'Fraunces:wght@100..900' },
    body: { family: 'Manrope', fallback: 'sans-serif', query: 'Manrope:wght@200..800' },
    why: 'Fraunces has soft, slightly wonky serifs that feel handmade; Manrope is clean enough to balance it.',
  },
  {
    id: 'luxury',
    name: 'Quiet luxury',
    featured: true,
    mood: 'Fashion, beauty and hospitality',
    heading: { family: 'Cormorant Garamond', fallback: 'serif', weight: 600, query: 'Cormorant+Garamond:wght@300..700' },
    body: { family: 'Montserrat', fallback: 'sans-serif', query: 'Montserrat:wght@100..900' },
    why: 'Delicate Garamond headlines read as couture; geometric Montserrat body text keeps it modern.',
  },
  {
    id: 'friendly',
    name: 'Friendly',
    featured: true,
    mood: 'Education, kids and community',
    heading: { family: 'Fredoka', fallback: 'sans-serif', weight: 600, query: 'Fredoka:wght@300..700' },
    body: { family: 'Nunito', fallback: 'sans-serif', query: 'Nunito:wght@200..1000' },
    why: 'Rounded terminals on both fonts feel approachable without turning childish in body copy.',
  },
  {
    id: 'startup',
    name: 'Bold startup',
    featured: true,
    mood: 'Launches and marketing sites',
    heading: { family: 'Bricolage Grotesque', fallback: 'sans-serif', weight: 800, query: 'Bricolage+Grotesque:wght@200..800' },
    body: { family: 'Figtree', fallback: 'sans-serif', query: 'Figtree:wght@300..900' },
    why: 'A punchy, slightly quirky grotesque for big claims, paired with a friendly geometric for everything else.',
  },
  {
    id: 'long-form',
    name: 'Long-form',
    featured: true,
    mood: 'Docs, news and reports',
    heading: { family: 'Schibsted Grotesk', fallback: 'sans-serif', weight: 700, query: 'Schibsted+Grotesk:wght@400..900' },
    body: { family: 'Literata', fallback: 'serif', query: 'Literata:wght@200..900' },
    why: 'A newsroom grotesque for headings over Literata, a serif designed for comfortable reading on screens.',
  },
  {
    id: 'geometric',
    name: 'Geometric clean',
    mood: 'Apps and tech startups',
    heading: { family: 'Outfit', fallback: 'sans-serif', weight: 600, query: 'Outfit:wght@100..900' },
    body: { family: 'Work Sans', fallback: 'sans-serif', query: 'Work+Sans:wght@100..900' },
    why: 'Outfit’s round geometry makes short, confident headlines; Work Sans keeps interface text plain and readable.',
  },
  {
    id: 'legible',
    name: 'Highly legible',
    mood: 'Public services, health and accessibility',
    heading: { family: 'Lexend', fallback: 'sans-serif', weight: 600, query: 'Lexend:wght@100..900' },
    body: { family: 'Atkinson Hyperlegible Next', fallback: 'sans-serif', query: 'Atkinson+Hyperlegible+Next:wght@200..800' },
    why: 'Both were designed for reading ease: Lexend widens spacing, Atkinson makes easily confused letters distinct.',
  },
  {
    id: 'fashion',
    name: 'Fashion',
    mood: 'Fashion, beauty and retail',
    heading: { family: 'Bodoni Moda', fallback: 'serif', weight: 600, query: 'Bodoni+Moda:wght@400..900' },
    body: { family: 'Jost', fallback: 'sans-serif', query: 'Jost:wght@100..900' },
    why: 'Razor-thin Bodoni contrast reads as a magazine cover; Jost is a clean geometric that never competes.',
  },
  {
    id: 'bookish',
    name: 'Bookish',
    mood: 'Books, blogs and nonprofits',
    heading: { family: 'Lora', fallback: 'serif', weight: 700, query: 'Lora:wght@400..700' },
    body: { family: 'Open Sans', fallback: 'sans-serif', query: 'Open+Sans:wght@300..800' },
    why: 'Lora’s brushed curves feel literary and warm; Open Sans is a neutral workhorse for everything else.',
  },
  {
    id: 'sports',
    name: 'Sports & news',
    mood: 'Sports, news and events',
    heading: { family: 'Oswald', fallback: 'sans-serif', weight: 600, query: 'Oswald:wght@200..700' },
    body: { family: 'Roboto', fallback: 'sans-serif', query: 'Roboto:wght@100..900' },
    why: 'Condensed Oswald fits big headlines into small spaces; Roboto handles dense copy and data.',
  },
  {
    id: 'creative',
    name: 'Creative studio',
    mood: 'Design studios and portfolios',
    heading: { family: 'Syne', fallback: 'sans-serif', weight: 700, query: 'Syne:wght@400..800' },
    body: { family: 'Manrope', fallback: 'sans-serif', query: 'Manrope:wght@200..800' },
    why: 'Syne’s wide, eccentric shapes signal art direction; Manrope keeps the body text calm.',
  },
  {
    id: 'handmade',
    name: 'Handmade',
    mood: 'Cafés, crafts and small shops',
    heading: { family: 'Caveat', fallback: 'cursive', weight: 700, query: 'Caveat:wght@400..700' },
    body: { family: 'Karla', fallback: 'sans-serif', query: 'Karla:wght@200..800' },
    why: 'Handwritten Caveat headlines feel personal; Karla is a quirky grotesque that stays legible.',
  },
  {
    id: 'slab',
    name: 'Classic slab',
    mood: 'Apps, docs and dashboards',
    heading: { family: 'Roboto Slab', fallback: 'serif', weight: 700, query: 'Roboto+Slab:wght@100..900' },
    body: { family: 'Roboto', fallback: 'sans-serif', query: 'Roboto:wght@100..900' },
    why: 'Same skeleton, two finishes: slab serifs give headings weight while Roboto body text stays familiar.',
  },
  {
    id: 'elegant',
    name: 'Elegant',
    mood: 'Weddings, hotels and events',
    heading: { family: 'Cinzel', fallback: 'serif', weight: 600, query: 'Cinzel:wght@400..900' },
    body: { family: 'Raleway', fallback: 'sans-serif', query: 'Raleway:wght@100..900' },
    why: 'Roman inscriptional capitals feel ceremonial; Raleway adds a light, refined body voice.',
  },
  {
    id: 'playful',
    name: 'Playful',
    mood: 'Games, kids and community apps',
    heading: { family: 'Baloo 2', fallback: 'sans-serif', weight: 700, query: 'Baloo+2:wght@400..800' },
    body: { family: 'Quicksand', fallback: 'sans-serif', query: 'Quicksand:wght@300..700' },
    why: 'Chunky, rounded Baloo is pure fun; Quicksand keeps the round theme in lighter body text.',
  },
  {
    id: 'poster',
    name: 'Poster',
    mood: 'Campaigns, music and events',
    heading: { family: 'Anton', fallback: 'sans-serif', weight: 400, query: 'Anton' },
    body: { family: 'Archivo', fallback: 'sans-serif', query: 'Archivo:wght@100..900' },
    why: 'Ultra-condensed Anton shouts from a distance; Archivo is sturdy enough to sit underneath it.',
  },
  {
    id: 'retro-tech',
    name: 'Retro tech',
    mood: 'Developer tools and indie products',
    heading: { family: 'Space Mono', fallback: 'monospace', weight: 700, query: 'Space+Mono:wght@400;700' },
    body: { family: 'IBM Plex Sans', fallback: 'sans-serif', query: 'IBM+Plex+Sans:wght@100..700' },
    why: 'A monospaced headline nods to terminals; IBM Plex Sans brings engineered clarity to the copy.',
  },
  {
    id: 'newspaper',
    name: 'Newspaper',
    mood: 'Journalism and long reads',
    heading: { family: 'Libre Baskerville', fallback: 'serif', weight: 700, query: 'Libre+Baskerville:wght@400..700' },
    body: { family: 'Libre Franklin', fallback: 'sans-serif', query: 'Libre+Franklin:wght@100..900' },
    why: 'A classic newsprint combination: Baskerville authority over Franklin Gothic practicality.',
  },
  {
    id: 'soft-startup',
    name: 'Soft startup',
    mood: 'Consumer apps and onboarding',
    heading: { family: 'Urbanist', fallback: 'sans-serif', weight: 700, query: 'Urbanist:wght@100..900' },
    body: { family: 'Nunito Sans', fallback: 'sans-serif', query: 'Nunito+Sans:wght@200..1000' },
    why: 'Urbanist is modern and friendly at large sizes; Nunito Sans softens long instructions.',
  },
  {
    id: 'finance',
    name: 'Finance',
    mood: 'Banking, finance and insurance',
    heading: { family: 'Sora', fallback: 'sans-serif', weight: 600, query: 'Sora:wght@100..800' },
    body: { family: 'Inter', fallback: 'sans-serif', query: 'Inter:wght@100..900' },
    why: 'Sora’s precise geometry suits numbers and trust; Inter keeps tables and forms crisp.',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    mood: 'Restaurants, bars and labels',
    heading: { family: 'Abril Fatface', fallback: 'serif', weight: 400, query: 'Abril+Fatface' },
    body: { family: 'Lato', fallback: 'sans-serif', query: 'Lato:wght@400;700' },
    why: 'A heavy display didone with poster swagger, balanced by Lato’s warm, even body text.',
  },
];

export const FEATURED_PAIRINGS = FONT_PAIRINGS.filter((p) => p.featured);

export const findPairing = (id) => FONT_PAIRINGS.find((p) => p.id === id) || null;

/** The JSON stored on a palette (`palette.typography`). */
export function toTypography(pairing) {
  if (!pairing) return null;
  const pick = ({ family, fallback, weight, query }) => ({ family, fallback, query, ...(weight ? { weight } : {}) });
  return { id: pairing.id, name: pairing.name, heading: pick(pairing.heading), body: pick(pairing.body) };
}

/** CSS font-family value using the real family name, e.g. "'Playfair Display', serif". */
export const familyValue = (font) => `'${font.family}', ${font.fallback}`;

export function googleFontsUrl(typography) {
  if (!typography) return '';
  const families = [typography.heading, typography.body].map((f) => `family=${f.query}`).join('&');
  return `https://fonts.googleapis.com/css2?${families}&display=swap`;
}
