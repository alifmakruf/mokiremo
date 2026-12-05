import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C} from './theme';

/** Maskot robot "Pego" (periwinkle + putih, mata biru elektrik). */
export const Pego: React.FC<{width: number; wave?: boolean; phase?: number}> = ({
  width,
  wave = true,
  phase = 0,
}) => {
  const frame = useCurrentFrame() + phase;
  const float = Math.sin(frame / 14) * 5;
  const armAngle = wave ? 58 + Math.sin(frame * 0.38) * 18 : 24;
  const blinkCycle = frame % 96;
  const blink = blinkCycle > 90 ? 0.1 : 1;
  const glow = 0.6 + 0.4 * Math.sin(frame * 0.2);

  return (
    <svg width={width} height={width * 1.25} viewBox="0 0 200 250" overflow="visible">
      <defs>
        <linearGradient id="pgBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DDE6F3" />
        </linearGradient>
        <linearGradient id="pgHead" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#C9D8EE" />
        </linearGradient>
        <radialGradient id="pgEye" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#9CCBFF" />
          <stop offset="1" stopColor={C.pegoBlue} />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="240" rx="52" ry="8" fill="rgba(40,70,120,0.18)" />
      <g transform={`translate(0 ${float})`}>
        {/* kaki */}
        <ellipse cx="82" cy="222" rx="16" ry="9" fill={C.pegoPeriwinkle} />
        <ellipse cx="118" cy="222" rx="16" ry="9" fill={C.pegoPeriwinkle} />
        {/* lengan kiri */}
        <g transform="rotate(12 59 142)">
          <rect x="52" y="138" width="14" height="52" rx="7" fill="url(#pgBody)" stroke={C.pegoPeriwinkle} strokeWidth="3" />
        </g>
        {/* badan */}
        <rect x="62" y="124" width="76" height="94" rx="36" fill="url(#pgBody)" stroke={C.pegoPeriwinkle} strokeWidth="3" />
        <circle cx="100" cy="170" r="16" fill={C.pegoBlue} opacity={0.18 * glow + 0.1} />
        <circle cx="100" cy="170" r="10" fill={C.pegoBlue} />
        <circle cx="97" cy="167" r="3.5" fill="#fff" opacity="0.85" />
        {/* kepala */}
        <line x1="100" y1="32" x2="100" y2="12" stroke={C.pegoPeriwinkle} strokeWidth="5" strokeLinecap="round" />
        <circle cx="100" cy="9" r={14 * (0.9 + 0.2 * glow)} fill={C.pegoBlue} opacity="0.25" />
        <circle cx="100" cy="9" r="8" fill={C.pegoBlue} />
        <circle cx="28" cy="82" r="10" fill={C.pegoPeriwinkle} />
        <circle cx="172" cy="82" r="10" fill={C.pegoPeriwinkle} />
        <rect x="30" y="30" width="140" height="104" rx="50" fill="url(#pgHead)" stroke={C.pegoPeriwinkle} strokeWidth="3" />
        <rect x="46" y="50" width="108" height="62" rx="30" fill={C.pegoSlate} />
        <ellipse cx="80" cy="78" rx="11" ry={11 * blink} fill="url(#pgEye)" />
        <ellipse cx="120" cy="78" rx="11" ry={11 * blink} fill="url(#pgEye)" />
        <circle cx="76" cy="74" r="3" fill="#fff" opacity={blink} />
        <circle cx="116" cy="74" r="3" fill="#fff" opacity={blink} />
        <path d="M89 96 Q100 106 111 96" stroke="#7FB6FF" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="62" cy="98" r="7" fill="#FF6E8D" opacity="0.65" />
        <circle cx="138" cy="98" r="7" fill="#FF6E8D" opacity="0.65" />
        {/* lengan kanan melambai */}
        <g transform={`rotate(${armAngle} 141 150)`}>
          <rect x="134" y="94" width="14" height="58" rx="7" fill="url(#pgBody)" stroke={C.pegoPeriwinkle} strokeWidth="3" />
          <circle cx="141" cy="92" r="11" fill="#fff" stroke={C.pegoPeriwinkle} strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
};
