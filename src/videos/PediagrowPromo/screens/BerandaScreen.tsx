import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {BabyAvatar, MenuIcon, MenuKind, NavIcon, StatusBar} from '../icons';
import {Pego} from '../Pego';
import {Sparkle} from '../Background';
import {C, FONT_BODY, FONT_DISPLAY, SKY_GRADIENT} from '../theme';
import {pop, prog} from '../utils';

const MENUS: {title: string; kind: MenuKind}[] = [
  {title: 'Cek\nStunting', kind: 'cek'},
  {title: 'Grafik\nPertumbuhan', kind: 'grafik'},
  {title: 'Resep\nMPASI', kind: 'resep'},
  {title: 'Artikel\nKesehatan', kind: 'artikel'},
  {title: 'Lokasi\nFasyankes', kind: 'fasyankes'},
  {title: 'Permainan\n', kind: 'game'},
];

const ChildCard: React.FC<{name: string; age: string; girl: boolean; left: number; active?: boolean; t: number}> = ({
  name,
  age,
  girl,
  left,
  active,
  t,
}) => (
  <div
    style={{
      position: 'absolute',
      left,
      top: 146,
      width: 200,
      height: 128,
      borderRadius: 18,
      background: '#fff',
      border: `${active ? 2.2 : 1.5}px solid ${active ? (girl ? '#F472B6' : '#60A5FA') : '#E9EDEF'}`,
      boxShadow: '0 6px 16px rgba(30,58,138,0.16)',
      overflow: 'hidden',
      opacity: t,
      transform: `translateX(${(1 - t) * 60}px)`,
    }}
  >
    <div style={{height: 48, background: girl ? '#FDE8E4' : '#DDF0FF'}} />
    <div
      style={{
        position: 'absolute',
        left: 14,
        top: 22,
        width: 50,
        height: 50,
        borderRadius: 25,
        border: '2.5px solid #fff',
        overflow: 'hidden',
        boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
      }}
    >
      <BabyAvatar size={50} girl={girl} />
    </div>
    <div style={{position: 'absolute', left: 14, top: 82, fontFamily: FONT_BODY}}>
      <div style={{fontSize: 15, fontWeight: 700, color: '#0B1014'}}>{name}</div>
      <div style={{fontSize: 12.5, color: '#2C363D', marginTop: 3}}>{age}</div>
    </div>
    <div
      style={{
        position: 'absolute',
        right: 12,
        bottom: 12,
        width: 22,
        height: 22,
        borderRadius: 11,
        background: girl ? '#FFE4EC' : '#DBEAFE',
        color: girl ? '#EC4899' : '#2563EB',
        fontSize: 13,
        fontWeight: 900,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_BODY,
      }}
    >
      {girl ? '♀' : '♂'}
    </div>
  </div>
);

export const BerandaScreen: React.FC<{t0?: number; pulseAt?: number}> = ({t0 = 0, pulseAt = 9999}) => {
  const rawFrame = useCurrentFrame();
  const frame = rawFrame - t0;
  const {fps} = useVideoConfig();

  const headerIn = prog(frame, 0, 22);
  const profileIn = prog(frame, 8, 30);
  const card1 = prog(frame, 12, 34);
  const card2 = prog(frame, 20, 42);
  const pulse = prog(rawFrame, pulseAt, pulseAt + 28);
  const pulseOn = rawFrame >= pulseAt && rawFrame < pulseAt + 36;

  return (
    <div style={{width: 390, height: 844, position: 'relative', background: '#fff', overflow: 'hidden', fontFamily: FONT_BODY}}>
      {/* Header langit */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 390, height: 330, background: SKY_GRADIENT}} />
      <div style={{position: 'absolute', left: -30 + frame * 0.35, top: 70, opacity: 0.35}}>
        <svg width="110" height="40" viewBox="0 0 240 90">
          <g fill="#fff">
            <ellipse cx="70" cy="58" rx="60" ry="26" />
            <ellipse cx="130" cy="46" rx="56" ry="34" />
            <ellipse cx="180" cy="60" rx="50" ry="24" />
          </g>
        </svg>
      </div>
      <div style={{position: 'absolute', left: 250 - frame * 0.25, top: 104, opacity: 0.3}}>
        <svg width="90" height="34" viewBox="0 0 240 90">
          <g fill="#fff">
            <ellipse cx="70" cy="58" rx="60" ry="26" />
            <ellipse cx="130" cy="46" rx="56" ry="34" />
            <ellipse cx="180" cy="60" rx="50" ry="24" />
          </g>
        </svg>
      </div>
      <StatusBar color="#fff" />

      {/* Sapaan */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: 56,
          fontFamily: FONT_DISPLAY,
          fontWeight: 800,
          fontSize: 28,
          color: '#fff',
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * -14}px)`,
          textShadow: '0 2px 8px rgba(30,58,138,0.25)',
        }}
      >
        Hai, Bunda
      </div>
      <div
        style={{
          position: 'absolute',
          right: 16,
          top: 56,
          width: 38,
          height: 38,
          borderRadius: 19,
          background: '#fff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: headerIn,
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill={C.ink}>
          <path d="M12 22a2.2 2.2 0 0 0 2.2-2.2h-4.4A2.2 2.2 0 0 0 12 22zm6.5-6.2V11c0-3.2-1.7-5.9-4.7-6.6V3.7a1.8 1.8 0 0 0-3.6 0v.7C7.2 5.1 5.5 7.8 5.5 11v4.8L3.5 17.8v1h17v-1l-2-2z" />
        </svg>
        <div style={{position: 'absolute', right: 5, top: 4, width: 15, height: 15, borderRadius: 8, background: '#E53E3E', color: '#fff', fontSize: 9, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          2
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          top: 108,
          fontSize: 20,
          fontWeight: 700,
          color: '#fff',
          opacity: profileIn,
          transform: `translateY(${(1 - profileIn) * -10}px)`,
        }}
      >
        Profil Anak
      </div>
      <ChildCard name="Kaia Anastasya" age="1 tahun 3 bulan" girl left={16} active t={card1} />
      <ChildCard name="Raka Pratama" age="3 tahun 8 bulan" girl={false} left={230} t={card2} />

      {/* Menu */}
      {MENUS.map((m, i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const p = pop(frame, fps, 22 + i * 5, 11);
        const w = 108;
        const left = 16 + col * (w + 17);
        const top = 304 + row * 150;
        const isTarget = i === 0 && pulseOn;
        return (
          <div key={m.kind} style={{position: 'absolute', left, top, width: w, transform: `scale(${p})`, opacity: Math.min(1, p * 1.5)}}>
            {isTarget ? (
              <div
                style={{
                  position: 'absolute',
                  left: -6 - pulse * 10,
                  top: -6 - pulse * 10,
                  width: w + 12 + pulse * 20,
                  height: 96 + 12 + pulse * 20,
                  borderRadius: 26 + pulse * 6,
                  border: `3px solid ${C.primary}`,
                  opacity: 1 - pulse,
                }}
              />
            ) : null}
            <div
              style={{
                width: w,
                height: 96,
                borderRadius: 20,
                background: 'linear-gradient(135deg, #F3F9FF 0%, #E1F0FF 100%)',
                border: '1px solid #fff',
                boxShadow: '0 4px 10px rgba(57,133,231,0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div style={{position: 'absolute', top: 8, left: 9}}>
                <Sparkle size={9} color="rgba(255,255,255,0.95)" />
              </div>
              <div style={{position: 'absolute', bottom: -16, left: -14, width: 46, height: 46, borderRadius: 23, background: 'rgba(255,255,255,0.45)'}} />
              <MenuIcon kind={m.kind} size={58} />
            </div>
            <div style={{marginTop: 7, fontSize: 14, textAlign: 'center', color: '#000', lineHeight: 1.25, whiteSpace: 'pre-line', height: 36}}>
              {m.title}
            </div>
          </div>
        );
      })}

      {/* Kartu PediaGrow */}
      {(() => {
        const p = prog(frame, 52, 78);
        return (
          <div
            style={{
              position: 'absolute',
              left: 16,
              top: 612,
              width: 358,
              height: 98,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #EAF4FF 0%, #D4EBFE 65%, #E2FAF4 100%)',
              border: '1px solid #CCE4FB',
              boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
              overflow: 'hidden',
              opacity: p,
              transform: `translateY(${(1 - p) * 30}px)`,
            }}
          >
            <div style={{position: 'absolute', left: 16, top: 12}}>
              <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 22, lineHeight: 1.1}}>
                <span style={{color: C.pediaBlue}}>Pedia</span>
                <span style={{color: C.growGreen}}>Grow</span>
              </div>
              <div style={{fontSize: 12.5, fontWeight: 700, color: '#1E293B', lineHeight: 1.35, marginTop: 5}}>
                Pantau Pertumbuhan,
                <br />
                Cegah Stunting untuk Masa Depan
              </div>
            </div>
            <div style={{position: 'absolute', right: 14, top: 6}}>
              <Pego width={70} />
            </div>
          </div>
        );
      })()}

      {/* Judul section artikel */}
      <div style={{position: 'absolute', left: 16, right: 16, top: 730, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: prog(frame, 64, 84)}}>
        <span style={{fontSize: 18, fontWeight: 700, color: '#1A2228'}}>Artikel Terbaru</span>
        <span style={{fontSize: 13, fontWeight: 700, color: C.primary}}>Selengkapnya</span>
      </div>

      {/* Bottom nav */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 14,
          height: 64,
          borderRadius: 32,
          background: C.navBg,
          boxShadow: '0 4px 14px rgba(0,0,0,0.10)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: '0 6px',
        }}
      >
        {(
          [
            ['home', 'Beranda'],
            ['chat', 'Konsultasi'],
            ['search', 'Riwayat'],
            ['person', 'Profil'],
          ] as const
        ).map(([kind, label], i) => {
          const active = i === 0;
          return (
            <div key={kind} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 76}}>
              <div
                style={{
                  width: 40,
                  height: 36,
                  borderRadius: 18,
                  background: active ? '#fff' : 'transparent',
                  boxShadow: active ? '0 2px 8px rgba(0,0,0,0.10)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <NavIcon kind={kind} color={active ? C.navActive : '#9E9E9E'} />
              </div>
              <div style={{fontSize: 10.5, fontWeight: 700, marginTop: 1, color: active ? '#1A2228' : '#9E9E9E'}}>{label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
