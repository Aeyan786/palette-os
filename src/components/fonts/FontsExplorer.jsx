'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import AuthPrompt from '@/components/auth/AuthPrompt';
import { useAuth } from '@/components/providers/AuthProvider';
import Icon from '@/components/ui/Icon';
import { useToast } from '@/components/ui/Toast';
import { FEATURED_PAIRINGS, toTypography } from '@/data/fontPairings';
import { copyText, pairingCss } from '@/lib/export';
import { renderFamily } from '@/lib/fonts';
import { stashHandoff } from '@/lib/services/palettes';
import s from './Fonts.module.css';

const DEFAULT_HEADING = 'Colors that prove themselves';
const DEFAULT_BODY =
  'Palette OS tests every color on a real interface before it ships, so the brand you designed is the brand your users actually see.';

const specimenUrl = (family) => `https://fonts.google.com/specimen/${family.replace(/ /g, '+')}`;

export default function FontsExplorer() {
  const { status } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [heading, setHeading] = useState(DEFAULT_HEADING);
  const [body, setBody] = useState(DEFAULT_BODY);
  const [size, setSize] = useState(40);
  const [surface, setSurface] = useState('light');
  const [gate, setGate] = useState(null);

  const edited = heading !== DEFAULT_HEADING || body !== DEFAULT_BODY || size !== 40;

  const copyCss = async (pairing) => {
    await copyText(pairingCss(pairing));
    toast(`Copied CSS for the ${pairing.name} pairing`);
  };

  const apply = (pairing) => {
    const typography = toTypography(pairing);
    if (status === 'authenticated') {
      stashHandoff(null, 'fonts', { typography });
      router.push('/studio');
      return;
    }
    setGate(pairing);
  };

  const reset = () => {
    setHeading(DEFAULT_HEADING);
    setBody(DEFAULT_BODY);
    setSize(40);
  };

  return (
    <section className={s.section} id="pairings" aria-label="Font pairings">
      <div className="wrap">
        <div className={s.controls}>
          <label className={s.field}>
            <span>Heading text</span>
            <input value={heading} onChange={(e) => setHeading(e.target.value)} maxLength={80} placeholder={DEFAULT_HEADING} />
          </label>
          <label className={`${s.field} ${s.fieldWide}`}>
            <span>Paragraph text</span>
            <input value={body} onChange={(e) => setBody(e.target.value)} maxLength={280} placeholder={DEFAULT_BODY} />
          </label>
          <div className={s.field}>
            <span>
              <label htmlFor="font-heading-size">Heading size</label>
              <output htmlFor="font-heading-size">{size}px</output>
            </span>
            <input id="font-heading-size" type="range" min={24} max={60} step={1} value={size} onChange={(e) => setSize(Number(e.target.value))} className={s.range} />
          </div>
          <div className={s.field}>
            <span id="surface-label">Background</span>
            <div className={s.segmented} role="group" aria-labelledby="surface-label">
              {['light', 'dark'].map((id) => (
                <button key={id} type="button" aria-pressed={surface === id} onClick={() => setSurface(id)}>
                  <Icon name={id === 'light' ? 'sparkle' : 'moon'} size={13} /> {id === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className={`btn btn-ghost btn-sm ${s.reset}`} onClick={reset} disabled={!edited}>
            <Icon name="reset" size={14} /> Reset text
          </button>
        </div>

        <ul className={s.grid}>
          {FEATURED_PAIRINGS.map((pairing) => {
            const headingFamily = renderFamily(pairing.heading);
            const bodyFamily = renderFamily(pairing.body);
            return (
              <li key={pairing.id}>
                <article className={s.card} aria-labelledby={`pair-${pairing.id}`}>
                  <div className={s.cardHead}>
                    <h2 id={`pair-${pairing.id}`} className={s.name}>
                      {pairing.name}
                    </h2>
                    <span className={s.mood}>{pairing.mood}</span>
                  </div>

                  <div className={`${s.specimen} ${surface === 'dark' ? s.dark : ''}`}>
                    <p className={s.sampleHeading} style={{ fontFamily: headingFamily, fontWeight: pairing.heading.weight, fontSize: `min(${size}px, 10vw)` }}>
                      {heading.trim() || DEFAULT_HEADING}
                    </p>
                    {/* <p className={s.sampleBody} style={{ fontFamily: bodyFamily }}>
                      {body.trim() || DEFAULT_BODY}
                    </p> */}
                  </div>

                  <dl className={s.meta}>
                    <div>
                      <dt>Heading</dt>
                      <dd>
                        <a href={specimenUrl(pairing.heading.family)} target="_blank" rel="noreferrer">
                          {pairing.heading.family} <Icon name="external" size={11} />
                        </a>
                        <span className={s.weight}>{pairing.heading.weight}</span>
                      </dd>
                    </div>
                    <div>
                      <dt>Body</dt>
                      <dd>
                        <a href={specimenUrl(pairing.body.family)} target="_blank" rel="noreferrer">
                          {pairing.body.family} <Icon name="external" size={11} />
                        </a>
                        <span className={s.weight}>400</span>
                      </dd>
                    </div>
                  </dl>
                  {/* <p className={s.why}>{pairing.why}</p> */}

                  <div className={s.actions}>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => copyCss(pairing)}>
                      <Icon name="code" size={14} /> Copy CSS
                    </button>
                    <button type="button" className="btn btn-dark btn-sm" onClick={() => apply(pairing)}>
                      Apply in Studio <Icon name={status === 'authenticated' ? 'arrowRight' : 'lock'} size={13} />
                    </button>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <p className={s.note}>
          <Icon name="info" size={14} /> Fonts are free Google Fonts. Applying a pairing in the Studio sets it on your website and dashboard previews and adds it to your CSS,
          Tailwind, JSON and token exports.
        </p>
      </div>

      {gate && (
        <AuthPrompt
          intent="fonts"
          typography={toTypography(gate)}
          sample={
            <span className={s.gateSample} style={{ fontFamily: renderFamily(gate.heading), fontWeight: gate.heading.weight }}>
              Aa
            </span>
          }
          onClose={() => setGate(null)}
        />
      )}
    </section>
  );
}
