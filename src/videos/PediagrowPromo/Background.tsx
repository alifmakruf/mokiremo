import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './theme';

const CLOUDS = [
  {y: 210, w: 420, speed: 0.55, start: 100, o: 0.85},
  {y: 560, w: 300, speed: 0.38, start: 760, o: 0.7},
  {y: 1020, w: 380, speed: 0.48, start: 420, o: 0.75},
  {y: 1480, w: 460, speed: 0.34, start: -60, o: 0.8},
  {y: 1780, w: 320, speed: 0.6, start: 900, o: 0.65},
];

const LEAVES = [
  {x: 90, y: 1500, s: 74, c: C.growGreen, a: 0.9, p: 0.3, r: -30},
  {x: 940, y: 1250, s: 64, c: C.pediaBlue, a: 0.8, p: 1.2, r: 40},
  {x: 120, y: 760, s: 56, c: C.growGreen, a: 0.85, p: 2.1, r: 25},
  {x: 960, y: 560, s: 70, c: '#7FD8C4', a: 0.9, p: 0.8, r: -20},
  {x: 520, y: 1690, s: 52, c: C.pediaBlue, a: 0.6, p: 2.8, r: 60},
  {x: 60, y: 300, s: 60, c: '#7FB5FF', a: 0.8, p: 1.7, r: -45},
  {x: 900, y: 1700, s: 58, c: C.growGreen, a: 0.85, p: 3.4, r: 15},
  {x: 800, y: 130, s: 48, c: C.growGreen, a: 0.7, p: 0.1, r: 70},
];

const SPARKLES = [
  {x: 210, y: 420, s: 22, p: 0},
  {x: 880, y: 860, s: 30, p: 1.4},
  {x: 140, y: 1180, s: 26, p: 2.6},
  {x: 960, y: 1560, s: 24, p: 0.7},
  {x: 600, y: 120, s: 20, p: 2},
  {x: 330, y: 1840, s: 22, p: 3.3},
];

const Cloud: React.FC<{w: number; o: number}> = ({w, o}) => (
  <svg width={w} height={w * 0.375} viewBox="0 0 240 90" style={{opacity: o}}>
    <g fill="#fff">
      <ellipse cx="70" cy="58" rx="60" ry="26" />
      <ellipse cx="130" cy="46" rx="56" ry="34" />
      <ellipse cx="180" cy="60" rx="50" ry="24" />
      <rect x="40" y="56" width="170" height="30" rx="15" />
    </g>
  </svg>
);

export const Leaf: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path
      d="M8 70 C8 30 40 8 92 8 C92 56 64 92 8 70Z"
      fill={color}
    />
    <path
      d="M12 66 C34 52 58 34 84 14"
      stroke="rgba(255,255,255,0.6)"
      strokeWidth="3"
      fill="none"
      strokeLinecap="round"
    />
  </svg>
);

export const Sparkle: React.FC<{size: number; color?: string}> = ({
  size,
  color = '#fff',
}) => (
  <svg width={size} height={size} viewBox="-1 -1 2 2">
    <path
      d="M0 -1 C0.08 -0.25 0.25 -0.08 1 0 C0.25 0.08 0.08 0.25 0 1 C-0.08 0.25 -0.25 0.08 -1 0 C-0.25 -0.08 -0.08 -0.25 0 -1Z"
      fill={color}
    />
  </svg>
);

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #BFDDFB 0%, #DCEBFD 28%, #F1F7FE 60%, #FFFFFF 100%)',
        overflow: 'hidden',
      }}
    >
      {/* blob warna brand, bergerak pelan */}
      <div
        style={{
          position: 'absolute',
          left: -260 + Math.sin(t * 0.5) * 50,
          top: 420 + Math.cos(t * 0.4) * 40,
          width: 900,
          height: 900,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(60,195,166,0.30) 0%, rgba(60,195,166,0) 65%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -300 + Math.cos(t * 0.45) * 50,
          top: 1050 + Math.sin(t * 0.5) * 50,
          width: 1000,
          height: 1000,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(75,131,214,0.28) 0%, rgba(75,131,214,0) 65%)',
        }}
      />

      {/* awan */}
      {CLOUDS.map((c, i) => {
        const span = width + c.w + 200;
        const x = ((c.start + frame * c.speed) % span) - c.w - 100;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: c.y}}>
            <Cloud w={c.w} o={c.o} />
          </div>
        );
      })}

      {/* daun melayang */}
      {LEAVES.map((l, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: l.x + Math.sin(t * 0.9 + l.p) * 36,
            top: l.y + Math.cos(t * 0.7 + l.p) * 34,
            opacity: l.a,
            transform: `rotate(${l.r + Math.sin(t * 1.1 + l.p) * 28}deg)`,
          }}
        >
          <Leaf size={l.s} color={l.c} />
        </div>
      ))}

      {/* kilau */}
      {SPARKLES.map((s, i) => {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + s.p);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x,
              top: s.y,
              opacity: 0.35 + tw * 0.65,
              transform: `scale(${0.7 + tw * 0.5}) rotate(${t * 20}deg)`,
            }}
          >
            <Sparkle size={s.s} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
