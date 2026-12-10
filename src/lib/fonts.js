/**
 * Loads every font used by the pairings with next/font (self-hosted, no request to Google at runtime).
 * `preload: false` keeps them off pages that don't render them: only the Fonts page and the
 * Studio import this module, and a file downloads only when text first uses that family.
 * next/font needs literal options, so each call is spelled out.
 */
import {
  Abril_Fatface,
  Anton,
  Archivo,
  Atkinson_Hyperlegible_Next,
  Baloo_2,
  Bodoni_Moda,
  Bricolage_Grotesque,
  Caveat,
  Cinzel,
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Figtree,
  Fraunces,
  Fredoka,
  IBM_Plex_Sans,
  Inter,
  Jost,
  Karla,
  Lato,
  Lexend,
  Libre_Baskerville,
  Libre_Franklin,
  Literata,
  Lora,
  Manrope,
  Montserrat,
  Nunito,
  Nunito_Sans,
  Open_Sans,
  Oswald,
  Outfit,
  Playfair_Display,
  Quicksand,
  Raleway,
  Roboto,
  Roboto_Slab,
  Schibsted_Grotesk,
  Sora,
  Source_Sans_3,
  Space_Grotesk,
  Space_Mono,
  Syne,
  Urbanist,
  Work_Sans,
} from 'next/font/google';
import { findPairing } from '@/data/fontPairings';

const abrilFatface = Abril_Fatface({ subsets: ['latin'], weight: '400', display: 'swap', preload: false });
const anton = Anton({ subsets: ['latin'], weight: '400', display: 'swap', preload: false });
const archivo = Archivo({ subsets: ['latin'], display: 'swap', preload: false });
// next/font has no fallback metrics for this family, so it skips the size-adjusted fallback
const atkinsonHyperlegibleNext = Atkinson_Hyperlegible_Next({ subsets: ['latin'], display: 'swap', preload: false, adjustFontFallback: false });
const baloo2 = Baloo_2({ subsets: ['latin'], display: 'swap', preload: false });
const bodoniModa = Bodoni_Moda({ subsets: ['latin'], display: 'swap', preload: false });
const bricolageGrotesque = Bricolage_Grotesque({ subsets: ['latin'], display: 'swap', preload: false });
const caveat = Caveat({ subsets: ['latin'], display: 'swap', preload: false });
const cinzel = Cinzel({ subsets: ['latin'], display: 'swap', preload: false });
const cormorantGaramond = Cormorant_Garamond({ subsets: ['latin'], display: 'swap', preload: false });
const dmSans = DM_Sans({ subsets: ['latin'], display: 'swap', preload: false });
const dmSerifDisplay = DM_Serif_Display({ subsets: ['latin'], weight: '400', display: 'swap', preload: false });
const figtree = Figtree({ subsets: ['latin'], display: 'swap', preload: false });
const fraunces = Fraunces({ subsets: ['latin'], display: 'swap', preload: false });
const fredoka = Fredoka({ subsets: ['latin'], display: 'swap', preload: false });
const ibmPlexSans = IBM_Plex_Sans({ subsets: ['latin'], display: 'swap', preload: false });
const inter = Inter({ subsets: ['latin'], display: 'swap', preload: false });
const jost = Jost({ subsets: ['latin'], display: 'swap', preload: false });
const karla = Karla({ subsets: ['latin'], display: 'swap', preload: false });
const lato = Lato({ subsets: ['latin'], weight: ['400', '700'], display: 'swap', preload: false });
const lexend = Lexend({ subsets: ['latin'], display: 'swap', preload: false });
const libreBaskerville = Libre_Baskerville({ subsets: ['latin'], display: 'swap', preload: false });
const libreFranklin = Libre_Franklin({ subsets: ['latin'], display: 'swap', preload: false });
const literata = Literata({ subsets: ['latin'], display: 'swap', preload: false });
const lora = Lora({ subsets: ['latin'], display: 'swap', preload: false });
const manrope = Manrope({ subsets: ['latin'], display: 'swap', preload: false });
const montserrat = Montserrat({ subsets: ['latin'], display: 'swap', preload: false });
const nunito = Nunito({ subsets: ['latin'], display: 'swap', preload: false });
const nunitoSans = Nunito_Sans({ subsets: ['latin'], display: 'swap', preload: false });
const openSans = Open_Sans({ subsets: ['latin'], display: 'swap', preload: false });
const oswald = Oswald({ subsets: ['latin'], display: 'swap', preload: false });
const outfit = Outfit({ subsets: ['latin'], display: 'swap', preload: false });
const playfairDisplay = Playfair_Display({ subsets: ['latin'], display: 'swap', preload: false });
const quicksand = Quicksand({ subsets: ['latin'], display: 'swap', preload: false });
const raleway = Raleway({ subsets: ['latin'], display: 'swap', preload: false });
const roboto = Roboto({ subsets: ['latin'], display: 'swap', preload: false });
const robotoSlab = Roboto_Slab({ subsets: ['latin'], display: 'swap', preload: false });
const schibstedGrotesk = Schibsted_Grotesk({ subsets: ['latin'], display: 'swap', preload: false });
const sora = Sora({ subsets: ['latin'], display: 'swap', preload: false });
const sourceSans3 = Source_Sans_3({ subsets: ['latin'], display: 'swap', preload: false });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], display: 'swap', preload: false });
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], display: 'swap', preload: false });
const syne = Syne({ subsets: ['latin'], display: 'swap', preload: false });
const urbanist = Urbanist({ subsets: ['latin'], display: 'swap', preload: false });
const workSans = Work_Sans({ subsets: ['latin'], display: 'swap', preload: false });

const LOADED = {
  'Abril Fatface': abrilFatface,
  Anton: anton,
  Archivo: archivo,
  'Atkinson Hyperlegible Next': atkinsonHyperlegibleNext,
  'Baloo 2': baloo2,
  'Bodoni Moda': bodoniModa,
  'Bricolage Grotesque': bricolageGrotesque,
  Caveat: caveat,
  Cinzel: cinzel,
  'Cormorant Garamond': cormorantGaramond,
  'DM Sans': dmSans,
  'DM Serif Display': dmSerifDisplay,
  Figtree: figtree,
  Fraunces: fraunces,
  Fredoka: fredoka,
  'IBM Plex Sans': ibmPlexSans,
  Inter: inter,
  Jost: jost,
  Karla: karla,
  Lato: lato,
  Lexend: lexend,
  'Libre Baskerville': libreBaskerville,
  'Libre Franklin': libreFranklin,
  Literata: literata,
  Lora: lora,
  Manrope: manrope,
  Montserrat: montserrat,
  Nunito: nunito,
  'Nunito Sans': nunitoSans,
  'Open Sans': openSans,
  Oswald: oswald,
  Outfit: outfit,
  'Playfair Display': playfairDisplay,
  Quicksand: quicksand,
  Raleway: raleway,
  Roboto: roboto,
  'Roboto Slab': robotoSlab,
  'Schibsted Grotesk': schibstedGrotesk,
  Sora: sora,
  'Source Sans 3': sourceSans3,
  'Space Grotesk': spaceGrotesk,
  'Space Mono': spaceMono,
  Syne: syne,
  Urbanist: urbanist,
  'Work Sans': workSans,
};

/** font-family value for rendering (the self-hosted face plus a generic fallback). */
export function renderFamily(font) {
  const loaded = LOADED[font?.family];
  return loaded ? `${loaded.style.fontFamily}, ${font.fallback}` : `'${font?.family}', ${font?.fallback || 'sans-serif'}`;
}

/** CSS variables that switch a preview to a palette's typography (empty when none is set). */
export function typographyVars(typography) {
  const pairing = typography && findPairing(typography.id);
  if (!pairing) return {};
  return {
    '--font-heading': renderFamily(pairing.heading),
    '--font-body': renderFamily(pairing.body),
    '--font-heading-weight': String(pairing.heading.weight || 700),
  };
}
