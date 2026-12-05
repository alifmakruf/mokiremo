import React from 'react';

export const SCREEN_W = 390;
export const SCREEN_H = 844;
export const PHONE_W = SCREEN_W + 24;
export const PHONE_H = SCREEN_H + 24;

/** Bingkai HP (layar 390x844, selaras ukuran logis layar Flutter). */
export const PhoneFrame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div
    style={{
      width: PHONE_W,
      height: PHONE_H,
      borderRadius: 64,
      padding: 12,
      boxSizing: 'border-box',
      position: 'relative',
      background: 'linear-gradient(145deg, #3A4651 0%, #0B1014 38%, #1A2228 100%)',
      boxShadow:
        '0 70px 120px rgba(30,70,140,0.35), 0 0 0 2px rgba(255,255,255,0.45) inset, 0 0 90px rgba(255,255,255,0.55)',
    }}
  >
    <div
      style={{
        width: SCREEN_W,
        height: SCREEN_H,
        borderRadius: 52,
        overflow: 'hidden',
        background: '#fff',
        position: 'relative',
      }}
    >
      {children}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 112,
          height: 32,
          borderRadius: 20,
          background: '#05080A',
          zIndex: 50,
        }}
      />
    </div>
  </div>
);

/** Kartu kaca melayang yang menampilkan potongan atas sebuah layar aplikasi. */
export const GlassScreenCard: React.FC<{
  width: number;
  height: number;
  offsetY?: number;
  children: React.ReactNode;
}> = ({width, height, offsetY = 0, children}) => {
  const pad = 10;
  const scale = (width - pad * 2) / SCREEN_W;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 44,
        padding: pad,
        boxSizing: 'border-box',
        background: 'rgba(255,255,255,0.55)',
        border: '3px solid rgba(255,255,255,0.9)',
        boxShadow:
          '0 40px 90px rgba(57,133,231,0.28), 0 0 70px rgba(255,255,255,0.85), 0 0 0 1px rgba(60,195,166,0.25)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          width: width - pad * 2,
          height: height - pad * 2,
          borderRadius: 34,
          overflow: 'hidden',
          position: 'relative',
          background: '#fff',
        }}
      >
        <div
          style={{
            width: SCREEN_W,
            height: SCREEN_H,
            transform: `translateY(${-offsetY * scale}px) scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
