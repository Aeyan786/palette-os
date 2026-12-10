'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import styles from './Hero.module.css';

/* Artwork only: the cards carry no text, and no card appears twice. */
const CARDS = [
  { type: 'video', src: '/assets/animated-rainbow.mp4' },
  { type: 'img', src: '/assets/hero_roses.jpg' },
  { type: 'fan' },
  { type: 'img', src: '/assets/pricing_pro.jpg' },
  { type: 'wave' },
  { type: 'img', src: '/assets/pricing_pink.jpg' },
  { type: 'tiles' },
  { type: 'img', src: '/assets/hero_dunes.jpg' },
  { type: 'prism' },
  { type: 'orbit' },
  { type: 'img', src: '/assets/pricing_lime.jpg' },
  { type: 'img', src: '/assets/pricing_drop.jpg' },
  { type: 'stripes' },
  { type: 'img', src: '/assets/pricing_spheres.jpg' },
  { type: 'bars' },
  { type: 'mark', src: '/assets/palette-os-mark.png' },
];

/* Brand cards: tints and shades of the two brand colors only. */
const CORAL = ['#eb3f27', '#f06a55', '#f59584', '#fbd5cd', '#fdeae6'];

function CardMedia({ card, index }) {
  switch (card.type) {
    case 'video':
      return (
        <video
          className={styles.cardMedia}
          src={card.src}
          poster="/assets/hero_roses.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          ref={(el) => {
            // React doesn't reflect `muted` as an attribute; set it so autoplay is allowed.
            if (el) el.muted = true;
          }}
        />
      );
    case 'img':
      return <Image className={styles.cardMedia} src={card.src} alt="" fill sizes="300px" loading="eager" draggable={false} />;
    case 'mark':
      return (
        <div className={styles.markCard}>
          <Image src={card.src} alt="" width={110} height={110} draggable={false} />
        </div>
      );
    case 'wave':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`wave-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f0c1b" />
              <stop offset="40%" stopColor="#2fd7a0" />
              <stop offset="75%" stopColor="#7a5cff" />
              <stop offset="100%" stopColor="#ffb938" />
            </linearGradient>
          </defs>
          <rect width="240" height="340" fill={`url(#wave-${index})`} />
          <path d="M0,180 C60,120 180,240 240,160 L240,340 L0,340 Z" fill="rgba(255,255,255,0.18)" />
          <path d="M0,230 C80,180 160,260 240,210 L240,340 L0,340 Z" fill="rgba(255,255,255,0.24)" />
          <circle cx="120" cy="110" r="45" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.6" />
          <circle cx="120" cy="110" r="15" fill="#fff" opacity="0.9" />
        </svg>
      );
    case 'prism':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`prism-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#190e2e" />
              <stop offset="50%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#ff453a" />
            </linearGradient>
          </defs>
          <rect width="240" height="340" fill={`url(#prism-${index})`} />
          <polygon points="120,40 210,190 30,190" fill="none" stroke="#ffb938" strokeWidth="3" opacity="0.75" />
          <polygon points="120,280 200,160 40,160" fill="none" stroke="#2fd7a0" strokeWidth="3" opacity="0.65" />
          <circle cx="120" cy="170" r="30" fill="#fff" opacity="0.85" />
        </svg>
      );
    case 'bars':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="none">
          <rect width="240" height="340" fill="#09090d" />
          <g transform="translate(30 80)">
            {['#e056fd', '#3aa0ff', '#2fd7a0', '#ffb938', '#ff5e5b', '#6c5ce7'].map((fill, i) => {
              const h = [110, 130, 90, 140, 100, 120][i];
              return <rect key={fill} x={i * 34} y={140 - h} width="22" height={h} rx="6" fill={fill} />;
            })}
          </g>
        </svg>
      );
    case 'fan':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="340" fill="#111113" />
          {CORAL.map((fill, i) => (
            <rect key={fill} x="96" y="70" width="48" height="190" rx="14" fill={fill} transform={`rotate(${(i - 2) * 16} 120 250)`} />
          ))}
          <circle cx="120" cy="250" r="9" fill="#111113" stroke="#fdeae6" strokeWidth="3" />
        </svg>
      );
    case 'tiles':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="340" fill="#fdeae6" />
          {Array.from({ length: 20 }, (_, i) => {
            const fills = ['#eb3f27', '#111113', '#fbd5cd', '#ffffff', '#f59584'];
            return <rect key={i} x={24 + (i % 4) * 50} y={36 + Math.floor(i / 4) * 56} width="42" height="48" rx="10" fill={fills[(i * 3 + Math.floor(i / 4)) % fills.length]} />;
          })}
        </svg>
      );
    case 'orbit':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id={`orbit-${index}`} cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#2a2a30" />
              <stop offset="100%" stopColor="#111113" />
            </radialGradient>
          </defs>
          <rect width="240" height="340" fill={`url(#orbit-${index})`} />
          {[110, 82, 54].map((r, i) => (
            <circle key={r} cx="120" cy="160" r={r} fill="none" stroke={CORAL[i + 1]} strokeWidth="2" opacity={0.5 + i * 0.2} />
          ))}
          <circle cx="120" cy="160" r="26" fill="#eb3f27" />
          <circle cx="202" cy="114" r="10" fill="#fbd5cd" />
          <circle cx="66" cy="214" r="7" fill="#f59584" />
        </svg>
      );
    case 'stripes':
      return (
        <svg className={styles.cardMedia} viewBox="0 0 240 340" preserveAspectRatio="xMidYMid slice">
          <rect width="240" height="340" fill="#eb3f27" />
          {['#111113', '#fdeae6', '#f59584', '#111113', '#fbd5cd'].map((fill, i) => (
            <path key={i} d={`M-40 ${300 - i * 52} Q 120 ${200 - i * 52} 280 ${300 - i * 52}`} fill="none" stroke={fill} strokeWidth="22" strokeLinecap="round" />
          ))}
        </svg>
      );
    default:
      return null;
  }
}

/**
 * Concave "amphitheater" ribbon. Every card sits on the inside of a cylinder whose
 * axis passes through the camera, so each card faces the viewer and neighbours are a
 * fixed arc apart: they can never intersect or overlap, at any scroll position.
 * The centre card is furthest away (smallest); cards grow and flare toward the edges.
 * Drag to scrub, hover to slow down.
 */
export default function HeroCarousel() {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const stage = stageRef.current;
    const cards = cardRefs.current.filter(Boolean);
    if (!stage || !cards.length) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const N = cards.length;
    const SPEED = 1 / 3200; // cards per millisecond

    let geo = null;
    let offset = 0; // in card units
    let target = 0;
    let dragging = false;
    let hovering = false;
    let visible = true;
    let startX = 0;
    let dragStart = 0;
    let last = performance.now();
    let raf = 0;

    const measure = () => {
      const width = stage.clientWidth || window.innerWidth;
      const small = width < 640;
      const cardWidth = cards[0].offsetWidth || 210;
      const camera = Math.max(width * 0.56, 260); // distance from camera to the screen plane
      const centreScale = small ? 0.74 : 0.62;
      const radius = camera / centreScale; // cylinder radius; the camera sits on its axis
      const gap = small ? 16 : 26;
      const step = 2 * Math.asin(Math.min(0.95, (cardWidth + gap) / 2 / radius)); // arc between neighbours
      const halfView = Math.atan(width / 2 / camera);
      geo = { camera, radius, step, limit: Math.min(halfView + step * 0.75, 1.3), pxPerCard: camera * Math.tan(step) };
      stage.style.perspective = `${camera}px`;
    };

    const layout = () => {
      const { camera, radius, step, limit } = geo;
      for (let i = 0; i < N; i++) {
        const card = cards[i];
        let pos = (((i + offset) % N) + N) % N;
        if (pos > N / 2) pos -= N;
        const theta = pos * step;
        const hidden = Math.abs(theta) > limit;
        card.style.visibility = hidden ? 'hidden' : 'visible';
        if (hidden) continue;
        const x = radius * Math.sin(theta);
        const z = camera - radius * Math.cos(theta);
        card.style.transform = `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${(-theta).toFixed(4)}rad)`;
        card.style.opacity = String(Math.min(1, (limit - Math.abs(theta)) / (step * 0.35)));
      }
    };

    const tick = (time) => {
      const dt = Math.min(time - last, 64);
      last = time;
      if (visible) {
        if (!dragging) {
          if (!reduceMotion) target -= dt * (hovering ? SPEED * 0.35 : SPEED);
          offset += (target - offset) * 0.08;
        }
        layout();
      }
      raf = requestAnimationFrame(tick);
    };

    measure();
    layout();
    raf = requestAnimationFrame(tick);

    const ro = new ResizeObserver(() => {
      measure();
      layout();
    });
    ro.observe(stage);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(stage);

    const onEnter = () => (hovering = true);
    const onLeave = () => (hovering = false);
    const onDown = (e) => {
      dragging = true;
      startX = e.clientX;
      dragStart = target;
      stage.classList.add(styles.grabbing);
    };
    const onMove = (e) => {
      if (!dragging) return;
      target = dragStart + (e.clientX - startX) / geo.pxPerCard;
      offset = target;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove(styles.grabbing);
    };

    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage} aria-hidden="true">
      <div className={styles.track}>
        {CARDS.map((card, i) => (
          <div
            key={`card-${i}`}
            className={styles.card}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
          >
            <CardMedia card={card} index={i} />
          </div>
        ))}
      </div>
    </div>
  );
}
