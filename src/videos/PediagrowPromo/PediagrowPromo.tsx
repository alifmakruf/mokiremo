import React from 'react';
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background, Sparkle} from './Background';
import {GlassRings, RingSpec} from './GlassRings';
import {LogoLockup} from './Logo';
import {Pego} from './Pego';
import {GlassScreenCard, PhoneFrame} from './PhoneFrame';
import {CheckIcon, MenuIcon, MenuKind} from './icons';
import {BerandaScreen} from './screens/BerandaScreen';
import {CekStuntingScreen} from './screens/CekStuntingScreen';
import {GrafikScreen} from './screens/GrafikScreen';
import {MpasiScreen} from './screens/MpasiScreen';
import {C, FONT_BODY, FONT_DISPLAY} from './theme';
import {easeInOut, pop, prog, smooth} from './utils';

/* ───────────────────────── Logo yang berpindah dari tengah ke atas ───────────────────────── */
const PersistentLogo: React.FC = () => {
  const f = useCurrentFrame();
  const move = prog(f, 70, 118, easeInOut);
  const y = interpolate(move, [0, 1], [820, 170]);
  const scale = interpolate(move, [0, 1], [1, 0.5]);
  const exit = prog(f, 232, 252);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y,
        display: 'flex',
        justifyContent: 'center',
        opacity: 1 - exit,
        transform: `translateY(-50%) scale(${scale})`,
      }}
    >
      <LogoLockup markSize={230} fontSize={150} />
    </div>
  );
};

/* ───────────────────────── Elemen kecil ───────────────────────── */
const GlassChip: React.FC<{children: React.ReactNode; p: number; floatPhase: number; frame: number}> = ({
  children,
  p,
  floatPhase,
  frame,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '20px 34px',
      borderRadius: 70,
      background: 'rgba(255,255,255,0.88)',
      border: '2px solid #fff',
      boxShadow: '0 24px 50px rgba(57,133,231,0.28), 0 0 40px rgba(255,255,255,0.9)',
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: 38,
      color: C.ink,
      opacity: Math.min(1, p * 1.5),
      transform: `translateY(${Math.sin((frame + floatPhase) / 16) * 12}px) scale(${0.6 + p * 0.4})`,
    }}
  >
    {children}
  </div>
);

const Headline: React.FC<{lines: string[]; startFrame: number; fontSize: number; gradientLast?: boolean; exit?: number}> = ({
  lines,
  startFrame,
  fontSize,
  gradientLast = true,
  exit = 0,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{textAlign: 'center', opacity: 1 - exit, transform: `translateY(${-exit * 60}px)`}}>
      {lines.map((line, li) => {
        const p = smooth(f, fps, startFrame + li * 8);
        const last = gradientLast && li === lines.length - 1;
        return (
          <div
            key={li}
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize,
              lineHeight: 1.08,
              opacity: p,
              transform: `translateY(${(1 - p) * 50}px)`,
              ...(last
                ? {
                    background: `linear-gradient(90deg, ${C.pediaBlue}, ${C.growGreen})`,
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text',
                    color: 'transparent',
                    WebkitTextFillColor: 'transparent',
                  }
                : {color: C.navy}),
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
};

/* ───────────────────────── Adegan 2: HP + beranda ───────────────────────── */
const SceneHero: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inP = spring({frame: f, fps, config: {damping: 16, mass: 0.9, stiffness: 90}});
  const exitP = prog(f, 162, 192, easeInOut);
  const float = Math.sin(f / 22) * 14;
  const rings = smooth(f, fps, 8);
  const ringFade = 1 - exitP;

  const ringsSpec: RingSpec[] = [
    {id: 'ha', cx: 540, cy: 1200, rx: 470, ry: 160, rotate: -20, speed: 0.005, width: 5},
    {id: 'hb', cx: 540, cy: 1200, rx: 410, ry: 130, rotate: 16, speed: 0.007, width: 4},
    {id: 'hc', cx: 540, cy: 1200, rx: 520, ry: 200, rotate: 4, speed: 0.004, width: 3, opacity: 0.6},
  ];

  const rotY = -26 * (1 - inP) + -9 * inP + exitP * 55 + Math.sin(f / 60) * 3;
  const rotX = 14 * (1 - inP) + 4 * inP;

  const chip1 = pop(f, fps, 96, 11);
  const chip2 = pop(f, fps, 112, 11);

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 318}}>
        <Headline lines={['Pantau Pertumbuhan,', 'Cegah Stunting']} startFrame={26} fontSize={82} exit={exitP} />
      </div>

      <div style={{opacity: ringFade}}>
        <GlassRings rings={ringsSpec} layer="back" progress={rings} />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 1210,
          opacity: Math.min(1, inP * 1.6) * (1 - exitP),
          transform: `translate(-50%, -50%) translate(${-exitP * 1100}px, ${(1 - inP) * 760 + float}px) perspective(2400px) rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.28)`,
        }}
      >
        <PhoneFrame>
          <BerandaScreen t0={22} pulseAt={104} />
        </PhoneFrame>
      </div>

      <div style={{opacity: ringFade}}>
        <GlassRings rings={ringsSpec} layer="front" progress={rings} />
      </div>

      <div style={{position: 'absolute', left: 60, top: 800, opacity: ringFade}}>
        <GlassChip p={chip1} frame={f} floatPhase={0}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
          Naik +0.3 kg
        </GlassChip>
      </div>
      <div style={{position: 'absolute', right: 56, top: 1500, opacity: ringFade}}>
        <GlassChip p={chip2} frame={f} floatPhase={30}>
          <span style={{width: 48, height: 48, borderRadius: 24, background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <CheckIcon size={28} />
          </span>
          Gizi Normal
        </GlassChip>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Adegan 3: kartu fitur melayang ───────────────────────── */
type FeatureCard = {
  key: string;
  side: 'left' | 'right';
  y: number;
  delay: number;
  offsetY: number;
  title: string;
  sub: string;
  icon: MenuKind;
  screen: React.ReactNode;
};

const CARD_W = 460;
const CARD_H = 470;

const FEATURES: FeatureCard[] = [
  {
    key: 'grafik',
    side: 'left',
    y: 350,
    delay: 8,
    offsetY: 120,
    title: 'Grafik Pertumbuhan',
    sub: 'Pantau berat & tinggi badan si Kecil',
    icon: 'grafik',
    screen: <GrafikScreen t0={14} />,
  },
  {
    key: 'cek',
    side: 'right',
    y: 850,
    delay: 26,
    offsetY: 80,
    title: 'Cek Stunting',
    sub: 'Deteksi dini lewat skrining AI bersama Pego',
    icon: 'cek',
    screen: <CekStuntingScreen t0={32} />,
  },
  {
    key: 'resep',
    side: 'left',
    y: 1350,
    delay: 44,
    offsetY: 40,
    title: 'Resep MPASI',
    sub: 'Menu sehat sesuai usia si Kecil',
    icon: 'resep',
    screen: <MpasiScreen t0={50} />,
  },
];

const SceneFeatures: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const exit = prog(f, 106, 128, easeInOut);

  const ringsSpec: RingSpec[] = FEATURES.flatMap((c, i) => {
    const cx = c.side === 'left' ? 60 + CARD_W / 2 : 1080 - 60 - CARD_W / 2;
    const cy = c.y + CARD_H / 2;
    return [
      {id: `f${i}a`, cx, cy, rx: 340, ry: 105, rotate: c.side === 'left' ? -14 : 14, speed: 0.006, width: 4},
      {id: `f${i}b`, cx, cy, rx: 300, ry: 85, rotate: c.side === 'left' ? 10 : -10, speed: 0.005, width: 3, opacity: 0.7},
    ];
  });
  // progres cincin mengikuti kemunculan kartu masing-masing
  const ringProg = (id: string) => {
    const idx = Number(id.charAt(1));
    return smooth(f, fps, FEATURES[idx].delay);
  };

  const renderRings = (layer: 'back' | 'front') =>
    FEATURES.map((c, i) => (
      <GlassRings key={`${layer}${i}`} layer={layer} progress={ringProg(`f${i}`) * (1 - exit)} rings={ringsSpec.filter((r) => r.id.startsWith(`f${i}`))} />
    ));

  return (
    <AbsoluteFill style={{opacity: 1 - exit * 0.0}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 128, opacity: 1 - exit}}>
        <Headline lines={['Satu aplikasi,', 'semua kebutuhan si Kecil']} startFrame={4} fontSize={64} />
      </div>

      {renderRings('back')}

      {FEATURES.map((c) => {
        const p = spring({frame: f - c.delay, fps, config: {damping: 15, mass: 0.9, stiffness: 90}});
        const x = c.side === 'left' ? 60 : 1080 - 60 - CARD_W;
        const dir = c.side === 'left' ? -1 : 1;
        const float = Math.sin((f + c.delay * 3) / 20) * 10;
        const lp = smooth(f, fps, c.delay + 14);
        const labelX = c.side === 'left' ? 60 + CARD_W + 40 : 60;
        const labelW = 1080 - 60 - (60 + CARD_W + 40); // lebar kolom label (tidak menimpa kartu)
        return (
          <React.Fragment key={c.key}>
            {/* kartu */}
            <div
              style={{
                position: 'absolute',
                left: x,
                top: c.y,
                opacity: Math.min(1, p * 1.5) * (1 - exit),
                transform: `translate(${dir * (1 - p) * 420}px, ${float - exit * 40}px) perspective(1800px) rotateY(${-dir * (10 + (1 - p) * 25)}deg) scale(${0.8 + p * 0.2})`,
              }}
            >
              <GlassScreenCard width={CARD_W} height={CARD_H} offsetY={c.offsetY}>
                {c.screen}
              </GlassScreenCard>
            </div>
            {/* label */}
            <div
              style={{
                position: 'absolute',
                left: labelX,
                width: labelW,
                top: c.y + CARD_H / 2 - 100,
                display: 'flex',
                flexDirection: c.side === 'left' ? 'row' : 'row-reverse',
                alignItems: 'center',
                gap: 20,
                opacity: lp * (1 - exit),
                transform: `translateX(${(1 - lp) * -dir * -60}px)`,
              }}
            >
              <div
                style={{
                  flex: '0 0 108px',
                  height: 108,
                  borderRadius: 34,
                  background: 'linear-gradient(135deg, #F3F9FF 0%, #E1F0FF 100%)',
                  border: '3px solid #fff',
                  boxShadow: '0 20px 40px rgba(57,133,231,0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MenuIcon kind={c.icon} size={70} />
              </div>
              <div style={{textAlign: c.side === 'left' ? 'left' : 'right'}}>
                <div style={{fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 46, lineHeight: 1.05, color: C.navy}}>{c.title}</div>
                <div style={{fontFamily: FONT_BODY, fontWeight: 700, fontSize: 26, lineHeight: 1.3, color: '#475569', marginTop: 8}}>{c.sub}</div>
              </div>
            </div>
          </React.Fragment>
        );
      })}

      {renderRings('front')}
    </AbsoluteFill>
  );
};

/* ───────────────────────── Adegan 4: penutup ───────────────────────── */
const SceneOutro: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const veil = 1 - prog(f, 0, 14);
  const tag = smooth(f, fps, 22);
  const tag2 = smooth(f, fps, 30);
  const pegoP = spring({frame: f - 8, fps, config: {damping: 12, mass: 0.8, stiffness: 100}});
  const cta = pop(f, fps, 44, 12);
  const ringP = smooth(f, fps, 10);

  const ringsSpec: RingSpec[] = [
    {id: 'oa', cx: 540, cy: 1400, rx: 420, ry: 125, rotate: -12, speed: 0.006, width: 5},
    {id: 'ob', cx: 540, cy: 1400, rx: 360, ry: 100, rotate: 10, speed: 0.008, width: 4, opacity: 0.8},
  ];

  return (
    <AbsoluteFill>
      <GlassRings rings={ringsSpec} layer="back" progress={ringP} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 540, display: 'flex', justifyContent: 'center', transform: 'translateY(-50%)'}}>
        <LogoLockup markSize={230} fontSize={150} />
      </div>

      <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center'}}>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 50,
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            color: C.slate,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 36}px)`,
          }}
        >
          Pantau Pertumbuhan,
        </div>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 50,
            lineHeight: 1.2,
            whiteSpace: 'nowrap',
            opacity: tag2,
            transform: `translateY(${(1 - tag2) * 36}px)`,
            background: `linear-gradient(90deg, ${C.pediaBlue}, ${C.growGreen})`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: 'transparent',
          }}
        >
          Cegah Stunting untuk Masa Depan
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 1330,
          opacity: Math.min(1, pegoP * 1.6),
          transform: `translate(-50%, -50%) translateY(${(1 - pegoP) * 300}px) scale(${0.6 + pegoP * 0.4})`,
        }}
      >
        <Pego width={420} />
      </div>
      {[
        {x: 290, y: 1130, s: 56, d: 52},
        {x: 770, y: 1180, s: 44, d: 58},
        {x: 330, y: 1520, s: 36, d: 64},
        {x: 760, y: 1540, s: 50, d: 60},
      ].map((s, i) => {
        const p = pop(f, fps, s.d, 9);
        return (
          <div key={i} style={{position: 'absolute', left: s.x, top: s.y, transform: `scale(${p}) rotate(${f * 3}deg)`}}>
            <Sparkle size={s.s} color={C.gold} />
          </div>
        );
      })}

      <GlassRings rings={ringsSpec} layer="front" progress={ringP} />

      <div style={{position: 'absolute', left: 0, right: 0, top: 1760, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 32,
            color: '#fff',
            padding: '20px 44px',
            borderRadius: 60,
            background: `linear-gradient(90deg, ${C.primary}, ${C.pediaBlue} 50%, ${C.growGreen})`,
            boxShadow: '0 18px 40px rgba(57,133,231,0.4)',
            opacity: Math.min(1, cta * 1.5),
            transform: `scale(${0.7 + cta * 0.3})`,
          }}
        >
          PediaGrow • Aplikasi Tumbuh Kembang Anak
        </div>
      </div>

      <AbsoluteFill style={{background: '#fff', opacity: veil * 0.55}} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── Komposisi utama ───────────────────────── */
export const PediagrowPromo: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Sequence from={0} durationInFrames={260} layout="none">
      <PersistentLogo />
    </Sequence>
    <Sequence from={70} durationInFrames={190}>
      <SceneHero />
    </Sequence>
    <Sequence from={235} durationInFrames={130}>
      <SceneFeatures />
    </Sequence>
    <Sequence from={345} durationInFrames={75}>
      <SceneOutro />
    </Sequence>
  </AbsoluteFill>
);
