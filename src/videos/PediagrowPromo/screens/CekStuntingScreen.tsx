import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {BackArrow, CheckIcon, StatusBar} from '../icons';
import {Pego} from '../Pego';
import {C, FONT_BODY, FONT_DISPLAY, SKY_GRADIENT} from '../theme';
import {pop, prog} from '../utils';

const Row: React.FC<{label: string; value: string}> = ({label, value}) => (
  <div style={{display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid #EEF2F6', fontSize: 13.5}}>
    <span style={{color: '#667781'}}>{label}</span>
    <span style={{color: '#0B1014', fontWeight: 700}}>{value}</span>
  </div>
);

export const CekStuntingScreen: React.FC<{t0?: number}> = ({t0 = 0}) => {
  const frame = useCurrentFrame() - t0;
  const {fps} = useVideoConfig();
  const hero = prog(frame, 0, 22);
  const badge = prog(frame, 8, 28);
  const result = pop(frame, fps, 22, 12);
  const sum = prog(frame, 38, 60);
  const rec = prog(frame, 50, 72);
  const check = pop(frame, fps, 34, 9);
  const pct = Math.round(prog(frame, 30, 58) * 94.2 * 10) / 10;

  return (
    <div style={{width: 390, height: 844, background: '#F6F9FD', position: 'relative', overflow: 'hidden', fontFamily: FONT_BODY}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 390, height: 280, background: SKY_GRADIENT}} />
      <StatusBar color="#fff" />
      <div style={{position: 'absolute', top: 58, left: 16, right: 16, display: 'flex', alignItems: 'center', gap: 12, opacity: hero}}>
        <BackArrow color="#fff" />
        <div style={{fontSize: 20, fontWeight: 700, color: '#fff'}}>Cek Stunting</div>
      </div>

      <div style={{position: 'absolute', left: 18, top: 108, width: 230, opacity: hero, transform: `translateY(${(1 - hero) * 18}px)`}}>
        <div style={{display: 'inline-block', background: 'rgba(255,255,255,0.28)', border: '1px solid rgba(255,255,255,0.6)', color: '#fff', fontSize: 11.5, fontWeight: 900, padding: '5px 10px', borderRadius: 20, opacity: badge}}>
          Skrining AI • Selesai
        </div>
        <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 25, lineHeight: 1.1, color: '#fff', marginTop: 9, textShadow: '0 2px 8px rgba(30,58,138,0.3)'}}>
          Hasil Analisis Stunting
        </div>
        <div style={{fontSize: 12, color: '#EAF3FD', marginTop: 7, lineHeight: 1.4, fontWeight: 700}}>
          Berikut ringkasan pengukuran si Kecil dan hasil skrining dari Pego.
        </div>
      </div>
      <div style={{position: 'absolute', right: 6, top: 96, opacity: hero}}>
        <Pego width={118} />
      </div>

      {/* Kartu hasil */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          top: 236,
          borderRadius: 20,
          background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
          padding: '16px 14px',
          textAlign: 'center',
          boxShadow: '0 10px 22px rgba(5,150,105,0.35)',
          opacity: Math.min(1, result * 1.4),
          transform: `scale(${0.85 + result * 0.15})`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10}}>
          <div style={{width: 34, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${check})`}}>
            <CheckIcon size={22} />
          </div>
          <div style={{fontSize: 21, fontWeight: 900, letterSpacing: 0.6, color: '#fff'}}>TIDAK STUNTING</div>
        </div>
        <div style={{display: 'inline-block', marginTop: 10, background: 'rgba(255,255,255,0.18)', color: '#fff', fontSize: 11, fontWeight: 700, padding: '5px 10px', borderRadius: 20, whiteSpace: 'nowrap'}}>
          Keyakinan Model {pct.toFixed(1)}% • Z-Score TB/U -0.85 SD
        </div>
      </div>

      {/* Ringkasan */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          top: 372,
          borderRadius: 18,
          background: '#fff',
          border: '1px solid #E9EDEF',
          padding: '12px 14px 4px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          opacity: sum,
          transform: `translateY(${(1 - sum) * 24}px)`,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2}}>
          <span style={{fontSize: 15, fontWeight: 700, color: '#0B1014'}}>Ringkasan Data Pemeriksaan</span>
          <span style={{fontSize: 10.5, fontWeight: 900, color: '#15803D', background: '#DCFCE7', borderRadius: 12, padding: '3px 8px'}}>Tersimpan</span>
        </div>
        <Row label="Nama Lengkap" value="Kaia Anastasya" />
        <Row label="Berat Badan Sekarang" value="9.1 kg" />
        <Row label="Tinggi Badan Sekarang" value="77 cm" />
      </div>

      {/* Rekomendasi */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          top: 556,
          borderRadius: 18,
          background: '#fff',
          border: '1px solid #E9EDEF',
          padding: '12px 14px',
          opacity: rec,
          transform: `translateY(${(1 - rec) * 24}px)`,
        }}
      >
        <div style={{fontSize: 15, fontWeight: 700, color: '#0B1014', marginBottom: 6}}>Rekomendasi</div>
        {['Pemberian pola asuh yang tepat', 'Memberikan MPASI yang optimal', 'Perbaikan kebersihan lingkungan'].map((t) => (
          <div key={t} style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#2C363D', padding: '4px 0'}}>
            <span style={{width: 18, height: 18, borderRadius: 9, background: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <CheckIcon size={11} color={C.primary} />
            </span>
            {t}
          </div>
        ))}
      </div>
    </div>
  );
};
