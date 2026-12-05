import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BabyAvatar, BackArrow, StatusBar} from '../icons';
import {C, FONT_BODY} from '../theme';
import {prog} from '../utils';

// Data contoh (bulan -> berat kg). Kurva median dan batas SD hanya ilustrasi.
const MONTHS = [0, 3, 6, 9, 12, 15];
const WEIGHTS = [3.2, 5.4, 7.0, 8.0, 8.7, 9.1];
const median = (m: number) => 3.4 + 7.8 * (1 - Math.exp(-m / 9));

const CH_W = 318;
const CH_H = 200;
const X0 = 30;
const Y0 = 10;
const PW = CH_W - X0 - 8;
const PH = CH_H - Y0 - 28;
const MAX_M = 24;
const MIN_W = 2;
const MAX_W = 15;
const px = (m: number) => X0 + (m / MAX_M) * PW;
const py = (w: number) => Y0 + PH - ((w - MIN_W) / (MAX_W - MIN_W)) * PH;

const curve = (factor: number) =>
  Array.from({length: 25}, (_, m) => `${m === 0 ? 'M' : 'L'}${px(m).toFixed(1)} ${py(median(m) * factor).toFixed(1)}`).join(' ');

const band = (hi: number, lo: number) => {
  const top = Array.from({length: 25}, (_, m) => `${m === 0 ? 'M' : 'L'}${px(m).toFixed(1)} ${py(median(m) * hi).toFixed(1)}`).join(' ');
  const bottom = Array.from({length: 25}, (_, i) => {
    const m = 24 - i;
    return `L${px(m).toFixed(1)} ${py(median(m) * lo).toFixed(1)}`;
  }).join(' ');
  return `${top} ${bottom} Z`;
};

const StatCard: React.FC<{title: string; value: string; unit: string; bg: string; fg: string; icon: 'w' | 'h'; p: number}> = ({
  title,
  value,
  unit,
  bg,
  fg,
  icon,
  p,
}) => (
  <div
    style={{
      flex: 1,
      background: '#fff',
      border: '1px solid #E9EDEF',
      borderRadius: 14,
      padding: '12px 10px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      boxShadow: '0 3px 8px rgba(0,0,0,0.05)',
      opacity: p,
      transform: `translateY(${(1 - p) * 20}px)`,
    }}
  >
    <div style={{width: 38, height: 38, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {icon === 'w' ? (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 7h12l2 13H4L6 7z" />
          <circle cx="12" cy="4.5" r="2" />
        </svg>
      ) : (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="2" width="6" height="20" rx="2" />
          <path d="M9 7h3M9 12h3M9 17h3" />
        </svg>
      )}
    </div>
    <div>
      <div style={{fontSize: 11.5, color: '#667781', fontWeight: 700}}>{title}</div>
      <div style={{fontSize: 21, fontWeight: 900, color: '#0B1014', lineHeight: 1.1}}>
        {value} <span style={{fontSize: 13, fontWeight: 700, color: '#667781'}}>{unit}</span>
      </div>
    </div>
  </div>
);

export const GrafikScreen: React.FC<{t0?: number}> = ({t0 = 0}) => {
  const frame = useCurrentFrame() - t0;
  const head = prog(frame, 0, 18);
  const info = prog(frame, 6, 26);
  const s1 = prog(frame, 14, 34);
  const s2 = prog(frame, 20, 40);
  const chart = prog(frame, 26, 46);
  const draw = prog(frame, 30, 66);

  const pts = MONTHS.map((m, i) => ({x: px(m), y: py(WEIGHTS[i])}));
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <div style={{width: 390, height: 844, background: '#F6F9FD', position: 'relative', overflow: 'hidden', fontFamily: FONT_BODY}}>
      <StatusBar color="#0B1014" />
      {/* App bar */}
      <div style={{position: 'absolute', top: 50, left: 0, right: 0, height: 56, display: 'flex', alignItems: 'center', padding: '0 16px', background: '#fff', opacity: head, boxShadow: '0 1px 0 #E9EDEF'}}>
        <BackArrow />
        <div style={{flex: 1, textAlign: 'center', fontSize: 20, fontWeight: 700, color: '#000', marginRight: 24}}>Grafik Pertumbuhan</div>
      </div>

      {/* Info anak */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 16,
          right: 16,
          height: 76,
          borderRadius: 16,
          background: 'linear-gradient(135deg, #EAF4FF 0%, #D4EBFE 100%)',
          border: '1px solid #CCE4FB',
          display: 'flex',
          alignItems: 'center',
          padding: '0 14px',
          gap: 12,
          opacity: info,
          transform: `translateY(${(1 - info) * 20}px)`,
        }}
      >
        <div style={{width: 48, height: 48, borderRadius: 24, overflow: 'hidden', border: '2.5px solid #fff'}}>
          <BabyAvatar size={48} girl />
        </div>
        <div style={{flex: 1}}>
          <div style={{fontSize: 16, fontWeight: 700, color: '#0B1014'}}>Kaia Anastasya</div>
          <div style={{fontSize: 11.5, color: '#475569', marginTop: 2, whiteSpace: 'nowrap'}}>Terakhir diupdate: Hari ini</div>
        </div>
        <div style={{background: '#DCFCE7', color: '#15803D', fontSize: 12, fontWeight: 900, borderRadius: 20, padding: '6px 11px', display: 'flex', alignItems: 'center', gap: 5}}>
          <span style={{width: 7, height: 7, borderRadius: 4, background: '#16A34A'}} />
          Gizi Normal
        </div>
      </div>

      {/* Kartu statistik */}
      <div style={{position: 'absolute', top: 210, left: 16, right: 16, display: 'flex', gap: 10}}>
        <StatCard title="Berat" value="9.1" unit="kg" bg="#E0F2FE" fg="#0284C7" icon="w" p={s1} />
        <StatCard title="Tinggi" value="77.0" unit="cm" bg="#DCFCE7" fg="#16A34A" icon="h" p={s2} />
      </div>

      {/* Grafik */}
      <div
        style={{
          position: 'absolute',
          top: 292,
          left: 16,
          right: 16,
          height: 288,
          borderRadius: 18,
          background: '#fff',
          border: '1px solid #E9EDEF',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          padding: '14px 14px 0',
          opacity: chart,
          transform: `translateY(${(1 - chart) * 26}px)`,
        }}
      >
        <div style={{fontSize: 15, fontWeight: 700, color: '#0B1014', marginBottom: 6}}>Grafik Pertumbuhan Anak</div>
        <svg width={CH_W} height={CH_H} viewBox={`0 0 ${CH_W} ${CH_H}`}>
          <path d={band(1.28, 0.76)} fill="#FEE2E2" opacity="0.7" />
          <path d={band(1.18, 0.84)} fill="#FEF3C7" />
          <path d={band(1.1, 0.9)} fill="#DCFCE7" />
          {[4, 8, 12].map((w) => (
            <g key={w}>
              <line x1={X0} x2={CH_W - 8} y1={py(w)} y2={py(w)} stroke="#E2E8F0" strokeDasharray="3 4" />
              <text x={X0 - 6} y={py(w) + 4} fontSize="10" textAnchor="end" fill="#94A3B8" fontFamily={FONT_BODY}>
                {w}
              </text>
            </g>
          ))}
          {[0, 6, 12, 18, 24].map((m) => (
            <text key={m} x={px(m)} y={CH_H - 8} fontSize="10" textAnchor="middle" fill="#94A3B8" fontFamily={FONT_BODY}>
              {m}
            </text>
          ))}
          <path d={curve(1)} fill="none" stroke="#16A34A" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.7" />
          <path d={line} fill="none" stroke={C.primary} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {pts.map((p, i) => {
            const vis = prog(draw, (i / pts.length) * 0.9, (i / pts.length) * 0.9 + 0.12);
            return <circle key={i} cx={p.x} cy={p.y} r={4.6 * vis} fill="#fff" stroke={C.primary} strokeWidth="2.6" />;
          })}
        </svg>
        <div style={{display: 'flex', gap: 14, fontSize: 11, color: '#64748B', fontWeight: 700, marginTop: 2, paddingLeft: 6}}>
          <span style={{display: 'flex', alignItems: 'center', gap: 5}}>
            <span style={{width: 14, height: 3, background: C.primary, borderRadius: 2}} /> Kaia
          </span>
          <span style={{display: 'flex', alignItems: 'center', gap: 5}}>
            <span style={{width: 14, height: 0, borderTop: '2px dashed #16A34A'}} /> Median
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          top: 600,
          height: 52,
          borderRadius: 14,
          background: C.primary,
          color: '#fff',
          fontSize: 17,
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 6px 14px rgba(57,133,231,0.35)',
          opacity: prog(frame, 50, 70),
        }}
      >
        + Data Pertumbuhan Baru
      </div>
    </div>
  );
};
