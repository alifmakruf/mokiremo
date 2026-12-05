import React from 'react';
import {C, FONT_BODY} from './theme';

export type MenuKind = 'cek' | 'grafik' | 'resep' | 'artikel' | 'fasyankes' | 'game';

export const MenuIcon: React.FC<{kind: MenuKind; size?: number}> = ({kind, size = 56}) => {
  const body = (() => {
    switch (kind) {
      case 'cek':
        return (
          <g>
            <circle cx="22" cy="14" r="7" fill="#FFB88C" />
            <rect x="12" y="23" width="20" height="19" rx="8" fill={C.primary} />
            <rect x="34" y="5" width="9" height="38" rx="3" fill={C.gold} />
            {[10, 16, 22, 28, 34].map((y, i) => (
              <rect key={y} x="34" y={y} width={i % 2 === 0 ? 5.5 : 3.5} height="1.7" fill="#B7791F" />
            ))}
          </g>
        );
      case 'grafik':
        return (
          <g>
            <rect x="6" y="26" width="8" height="16" rx="2" fill={C.primary} />
            <rect x="18" y="18" width="8" height="24" rx="2" fill={C.growGreen} />
            <rect x="30" y="10" width="8" height="32" rx="2" fill={C.gold} />
            <path d="M8 21 L20 13 L30 16 L42 5" stroke={C.navy} strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="42" cy="5" r="2.6" fill={C.navy} />
          </g>
        );
      case 'resep':
        return (
          <g>
            <path d="M8 25h32a16 16 0 0 1-32 0z" fill="#FF9F43" />
            <rect x="5" y="21.5" width="38" height="5" rx="2.5" fill={C.gold} />
            <path d="M18 17c-3-3 3-5 0-9M26 17c-3-3 3-5 0-9M34 17c-3-3 3-5 0-9" stroke="#94A3B8" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M14 36c3 3 9 4 14 3" stroke="#fff" strokeWidth="2" opacity="0.5" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'artikel':
        return (
          <g>
            <rect x="9" y="5" width="30" height="38" rx="5" fill="#fff" stroke={C.primary} strokeWidth="2.6" />
            <rect x="15" y="12" width="18" height="3.4" rx="1.7" fill="#93C5FD" />
            <rect x="15" y="19" width="12" height="3.4" rx="1.7" fill="#BFDBFE" />
            <path d="M24 38c-5-3.5-7-6-7-8.2a3.6 3.6 0 0 1 7-1.2 3.6 3.6 0 0 1 7 1.2c0 2.2-2 4.7-7 8.2z" fill="#EF4444" />
          </g>
        );
      case 'fasyankes':
        return (
          <g>
            <ellipse cx="24" cy="43" rx="11" ry="3" fill="rgba(30,58,138,0.18)" />
            <path d="M24 4c-8 0-13 6-13 13 0 9 13 25 13 25s13-16 13-25c0-7-5-13-13-13z" fill="#EF4444" />
            <rect x="21.5" y="10" width="5" height="14" rx="1.5" fill="#fff" />
            <rect x="17" y="14.5" width="14" height="5" rx="1.5" fill="#fff" />
          </g>
        );
      case 'game':
        return (
          <g>
            <rect x="4" y="13" width="40" height="23" rx="11.5" fill="#8B5CF6" />
            <rect x="12" y="22" width="11" height="3.6" rx="1.6" fill="#fff" />
            <rect x="15.7" y="18.3" width="3.6" height="11" rx="1.6" fill="#fff" />
            <circle cx="32" cy="21" r="2.8" fill={C.gold} />
            <circle cx="37.5" cy="26.5" r="2.8" fill={C.growGreen} />
          </g>
        );
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      {body}
    </svg>
  );
};

export const BabyAvatar: React.FC<{size: number; girl?: boolean}> = ({size, girl = true}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill={girl ? '#FFD6DE' : '#CFE8FF'} />
    <ellipse cx="50" cy="104" rx="36" ry="26" fill={girl ? '#F9A8C0' : '#7FB5FF'} />
    {girl ? (
      <g>
        <circle cx="23" cy="55" r="9" fill="#3B2A24" />
        <circle cx="77" cy="55" r="9" fill="#3B2A24" />
      </g>
    ) : null}
    <circle cx="50" cy="52" r="25" fill="#FFDCC2" />
    {girl ? (
      <path d="M24 50 C22 22 78 22 76 50 C68 38 32 38 24 50Z" fill="#3B2A24" />
    ) : (
      <path d="M26 46 C28 24 72 24 74 46 C64 36 36 36 26 46Z" fill="#4A3228" />
    )}
    <circle cx="41" cy="55" r="2.8" fill="#2D3748" />
    <circle cx="59" cy="55" r="2.8" fill="#2D3748" />
    <circle cx="35" cy="63" r="5" fill="#FFB4B4" opacity="0.65" />
    <circle cx="65" cy="63" r="5" fill="#FFB4B4" opacity="0.65" />
    <path d="M44 66 Q50 72 56 66" stroke="#C2410C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </svg>
);

export const StatusBar: React.FC<{color?: string}> = ({color = '#fff'}) => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 50,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '8px 30px 0 34px',
      fontFamily: FONT_BODY,
      fontWeight: 700,
      fontSize: 15,
      color,
      zIndex: 10,
    }}
  >
    <span>9:41</span>
    <span style={{display: 'flex', gap: 6, alignItems: 'center'}}>
      <svg width="18" height="12" viewBox="0 0 18 12">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 4.6} y={9 - i * 3} width="3" height={3 + i * 3} rx="1" fill={color} />
        ))}
      </svg>
      <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round">
        <path d="M1.5 4.2 C5.5 0.6 10.5 0.6 14.5 4.2" />
        <path d="M4 7 C6.5 4.8 9.5 4.8 12 7" />
        <circle cx="8" cy="10" r="1" fill={color} />
      </svg>
      <svg width="26" height="12" viewBox="0 0 26 12">
        <rect x="0.7" y="0.7" width="21" height="10.6" rx="3.2" fill="none" stroke={color} opacity="0.5" />
        <rect x="2.2" y="2.2" width="15" height="7.6" rx="2" fill={color} />
        <rect x="23" y="4" width="2" height="4" rx="1" fill={color} opacity="0.5" />
      </svg>
    </span>
  </div>
);

export const BackArrow: React.FC<{color?: string}> = ({color = '#1A2228'}) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);

export const CheckIcon: React.FC<{size?: number; color?: string}> = ({size = 24, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const NavIcon: React.FC<{kind: 'home' | 'chat' | 'search' | 'person'; color: string}> = ({kind, color}) => {
  const s = 26;
  switch (kind) {
    case 'home':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </svg>
      );
    case 'chat':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z" />
        </svg>
      );
    case 'search':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21" />
          <path d="M8 10.5h5" />
        </svg>
      );
    case 'person':
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill={color}>
          <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
      );
  }
};
