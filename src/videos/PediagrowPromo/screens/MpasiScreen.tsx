import React from 'react';
import {useCurrentFrame} from 'remotion';
import {BackArrow, StatusBar} from '../icons';
import {C, FONT_BODY} from '../theme';
import {prog} from '../utils';

const RECIPES = [
  {name: 'Bubur Hati Ayam Wortel', age: '6-8 bulan', time: '25 menit', c1: '#FFB86B', c2: '#FF9F43'},
  {name: 'Puree Alpukat Pisang', age: '6-8 bulan', time: '10 menit', c1: '#B5E48C', c2: '#76C893'},
  {name: 'Nasi Tim Salmon Brokoli', age: '9-11 bulan', time: '35 menit', c1: '#FFC2B4', c2: '#FF8FA3'},
];

const Bowl: React.FC<{c1: string; c2: string}> = ({c1, c2}) => (
  <svg width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="32" fill={c1} opacity="0.35" />
    <path d="M10 32h44a22 22 0 0 1-44 0z" fill="#fff" />
    <path d="M13 32h38a19 19 0 0 1-38 0z" fill={c2} opacity="0.9" />
    <rect x="8" y="29" width="48" height="5" rx="2.5" fill="#fff" />
    <path d="M24 24c-3-3 3-5 0-9M33 24c-3-3 3-5 0-9M42 24c-3-3 3-5 0-9" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </svg>
);

export const MpasiScreen: React.FC<{t0?: number}> = ({t0 = 0}) => {
  const frame = useCurrentFrame() - t0;
  const head = prog(frame, 0, 18);
  const search = prog(frame, 6, 26);
  const chips = prog(frame, 12, 32);

  return (
    <div style={{width: 390, height: 844, background: '#F6F9FD', position: 'relative', overflow: 'hidden', fontFamily: FONT_BODY}}>
      <StatusBar color="#0B1014" />
      <div style={{position: 'absolute', top: 50, left: 0, right: 0, height: 56, display: 'flex', alignItems: 'center', padding: '0 16px', background: '#fff', opacity: head, boxShadow: '0 1px 0 #E9EDEF'}}>
        <BackArrow />
        <div style={{flex: 1, textAlign: 'center', fontSize: 20, fontWeight: 700, color: '#000', marginRight: 24}}>Daftar Resep MPASI</div>
      </div>

      <div style={{position: 'absolute', top: 120, left: 16, right: 16, height: 46, borderRadius: 14, background: '#fff', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', padding: '0 14px', gap: 10, opacity: search, transform: `translateY(${(1 - search) * 14}px)`}}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8696A0" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21" />
        </svg>
        <span style={{fontSize: 14.5, color: '#8696A0'}}>Cari Resep MPASI</span>
      </div>

      <div style={{position: 'absolute', top: 178, left: 16, display: 'flex', gap: 8, opacity: chips}}>
        {['Semua', '6-8 bulan', '9-11 bulan', '12-23 bulan'].map((c, i) => (
          <div key={c} style={{fontSize: 12, fontWeight: 700, padding: '7px 10px', borderRadius: 18, whiteSpace: 'nowrap', background: i === 0 ? C.primary : '#fff', color: i === 0 ? '#fff' : '#475569', border: i === 0 ? 'none' : '1px solid #E2E8F0'}}>
            {c}
          </div>
        ))}
      </div>

      {RECIPES.map((r, i) => {
        const p = prog(frame, 18 + i * 7, 40 + i * 7);
        return (
          <div
            key={r.name}
            style={{
              position: 'absolute',
              top: 226 + i * 112,
              left: 16,
              right: 16,
              height: 98,
              borderRadius: 18,
              background: '#fff',
              border: '1px solid #E9EDEF',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '0 14px',
              opacity: p,
              transform: `translateX(${(1 - p) * 60}px)`,
            }}
          >
            <Bowl c1={r.c1} c2={r.c2} />
            <div style={{flex: 1}}>
              <div style={{fontSize: 15.5, fontWeight: 700, color: '#0B1014', lineHeight: 1.2}}>{r.name}</div>
              <div style={{display: 'flex', gap: 6, marginTop: 8}}>
                <span style={{fontSize: 11, fontWeight: 900, color: '#1D4ED8', background: '#DBEAFE', borderRadius: 10, padding: '3px 8px'}}>{r.age}</span>
                <span style={{fontSize: 11, fontWeight: 900, color: '#047857', background: '#D1FAE5', borderRadius: 10, padding: '3px 8px'}}>{r.time}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
