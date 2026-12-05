import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT_BODY, FONT_DISPLAY} from './theme';
import {pop, prog} from './utils';
import {Sparkle} from './Background';

/** Logo PediaGrow: dua daun (biru + tosca), kepala bayi, bintang emas. */
export const LogoMark: React.FC<{size: number}> = ({size}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const leafL = pop(frame, fps, 4);
  const leafR = pop(frame, fps, 9);
  const head = pop(frame, fps, 15, 10);
  const star = pop(frame, fps, 22, 9);
  const twinkle = 0.85 + 0.15 * Math.sin(frame * 0.25);

  return (
    <svg width={size} height={size} viewBox="0 0 160 160" overflow="visible">
      <defs>
        <radialGradient id="logoGlow">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80" cy="82" r="78" fill="url(#logoGlow)" />
      <g
        style={{
          transformOrigin: '80px 122px',
          transform: `scale(${leafL}) rotate(${(1 - leafL) * -30}deg)`,
        }}
      >
        <path d="M80 122 C40 118 20 84 28 48 C62 52 84 80 80 122Z" fill={C.pediaBlue} />
        <path
          d="M80 122 C62 96 48 76 34 54"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <g
        style={{
          transformOrigin: '80px 122px',
          transform: `scale(${leafR}) rotate(${(1 - leafR) * 30}deg)`,
        }}
      >
        <path d="M80 122 C120 118 140 84 132 48 C98 52 76 80 80 122Z" fill={C.growGreen} />
        <path
          d="M80 122 C98 96 112 76 126 54"
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <g style={{transformOrigin: '80px 84px', transform: `scale(${head})`}}>
        <circle cx="80" cy="80" r="17" fill="#FFD9BF" />
        <path d="M64 76 C64 62 96 62 96 76 C90 70 70 70 64 76Z" fill="#6B4A3A" />
        <circle cx="74" cy="82" r="1.8" fill="#2D3748" />
        <circle cx="86" cy="82" r="1.8" fill="#2D3748" />
        <circle cx="69" cy="88" r="3.2" fill="#FFB4B4" opacity="0.7" />
        <circle cx="91" cy="88" r="3.2" fill="#FFB4B4" opacity="0.7" />
        <path d="M76 89 Q80 93 84 89" stroke="#C2410C" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <path
        d="M58 134 Q80 144 102 134"
        stroke={C.pediaBlue}
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        opacity={leafL}
      />
      <g
        style={{
          transformOrigin: '118px 26px',
          transform: `scale(${star * twinkle}) rotate(${frame * 2}deg)`,
        }}
      >
        <g transform="translate(100 8)">
          <Sparkle size={36} color={C.gold} />
        </g>
      </g>
    </svg>
  );
};

/** Wordmark "Pedia" + "Grow" dengan animasi huruf per huruf. */
export const Wordmark: React.FC<{fontSize: number}> = ({fontSize}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const letters = [
    ...'Pedia'.split('').map((ch) => ({ch, color: C.pediaBlue})),
    ...'Grow'.split('').map((ch) => ({ch, color: C.growGreen})),
  ];
  return (
    <div
      style={{
        display: 'flex',
        fontFamily: FONT_DISPLAY,
        fontWeight: 800,
        fontSize,
        lineHeight: 1,
        letterSpacing: -1,
      }}
    >
      {letters.map((l, i) => {
        const p = pop(frame, fps, 16 + i * 2, 12);
        return (
          <span
            key={i}
            style={{
              color: l.color,
              display: 'inline-block',
              opacity: Math.min(1, p * 1.4),
              transform: `translateY(${(1 - p) * fontSize * 0.6}px) scale(${0.6 + p * 0.4})`,
              textShadow: '0 6px 18px rgba(57,133,231,0.18)',
            }}
          >
            {l.ch}
          </span>
        );
      })}
    </div>
  );
};

export const LogoLockup: React.FC<{markSize?: number; fontSize?: number; showSubtitle?: boolean}> = ({
  markSize = 220,
  fontSize = 150,
  showSubtitle = true,
}) => {
  const frame = useCurrentFrame();
  const sub = prog(frame, 38, 62);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <LogoMark size={markSize} />
      <div style={{marginTop: -markSize * 0.04}}>
        <Wordmark fontSize={fontSize} />
      </div>
      {showSubtitle ? (
        <div
          style={{
            marginTop: fontSize * 0.14,
            fontFamily: FONT_BODY,
            fontWeight: 700,
            fontSize: fontSize * 0.2,
            letterSpacing: fontSize * 0.07,
            color: '#64748B',
            opacity: sub,
            transform: `translateY(${(1 - sub) * 16}px)`,
            whiteSpace: 'nowrap',
          }}
        >
          PEDIATRIC HEALTH &amp; GROWTH
        </div>
      ) : null}
    </div>
  );
};
