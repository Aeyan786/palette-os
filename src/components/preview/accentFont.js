/**
 * The italic serif used for accent words in the mockup headings ("media *marketing*").
 * Exposed as `--font-accent` on the mockup root; a palette's font pairing replaces it
 * with the heading face (see kit.module.css `.serif`).
 */
import { Instrument_Serif } from 'next/font/google';

export const accentFont = Instrument_Serif({ subsets: ['latin'], weight: '400', style: 'italic', variable: '--font-accent', display: 'swap', preload: false });
