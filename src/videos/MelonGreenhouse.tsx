import React, { createContext, useContext } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

// ============================================================================
// SCHEMA (bisa diubah di Remotion Studio)
// ============================================================================
export const melonGreenhouseSchema = z.object({
  // Background & Tampilan
  transparentBg: z.boolean().default(true), // true: background transparan (alpha channel); false: pakai warna bgTop/bgBottom
  showBackdropGlow: z.boolean().default(false), // hilangkan backdrop / glow oval putih di belakang greenhouse
  showSlab: z.boolean().default(true), // lantai/pondasi slab putih di bawah greenhouse
  showGrid: z.boolean().default(false), // garis grid di latar belakang (false agar transparan bersih)
  doodleMode: z.enum(["minimal", "full", "none"]).default("minimal"), // kurangi doodle line ("minimal" = rapi & tidak ramai, "full" = ramai, "none" = tanpa doodle)
  // Animasi Build & Pantulan
  buildBounce: z.number().min(0).max(1).default(0.42), // skala pantulan animasi naik (0 = tanpa pantulan/flat, 0.12 = pantulan tipis halus, 1.0 = pantulan penuh)

  bgTop: zColor().default("#F1F4F9"),
  bgBottom: zColor().default("#D8E0EB"),

  accentGreen: zColor().default("#2FB36B"),
  accentGold: zColor().default("#F2C14E"),
  particleCount: z.number().min(0).max(60).default(35),
  spinTurns: z.number().min(1).max(3).default(1),
  glintIntensity: z.number().min(0).max(2).default(1),
  audioVolume: z.number().min(0).max(1).default(1),
});
export type MelonGreenhouseProps = z.infer<typeof melonGreenhouseSchema>;

// ============================================================================
// THEME & GEOMETRI (satu sumber angka untuk seluruh scene)
// ============================================================================
const THEME = {
  slate: "#8EA0B5",
  ink: "#2B3A4A",
  soil: "#4C7A5C",
  glassA: "rgba(104,176,186,0.36)",
  glassB: "rgba(176,220,226,0.14)",
  frameLine: "rgba(247,250,253,0.96)",
  edge: "rgba(110,130,155,0.38)",
} as const;

const GEO = { W: 520, D: 760, H: 270, R: 140, FY: 140 } as const;
const WALL_TOP = GEO.FY - GEO.H;
const APEX = WALL_TOP - GEO.R;
const ROOF_DEG = (Math.atan(GEO.R / (GEO.W / 2)) * 180) / Math.PI;
const ROOF_RAD = (ROOF_DEG * Math.PI) / 180;
const ROOF_L = Math.hypot(GEO.W / 2, GEO.R);
const SCENE_SCALE = 1.15;

// Timeline dalam DETIK (frame = detik * fps)
const T = {
  slab: 0.3,
  posts: 0.9,
  beams: 1.9,
  rafters: 2.7,
  ridge: 3.4,
  back: 3.7,
  left: 4.0,
  right: 4.3,
  front: 4.6,
  roofL: 5.1,
  roofR: 5.4,
  door: 5.8,
  bed: 6.1,
  plants: 6.5,
  flipStart: 7.5, // 2D vector -> flip -> 3D
  flipEnd: 8.8,
  spinStart: 9.1,
  spinEnd: 13.7,
  total: 15,
} as const;

export const MELON_GREENHOUSE_DURATION_SEC = T.total;

type Cfg = { damping: number; stiffness: number; mass: number };
const SPR: Cfg[] = [
  { damping: 18, stiffness: 140, mass: 1 },
  { damping: 16, stiffness: 150, mass: 0.9 },
  { damping: 20, stiffness: 130, mass: 1.1 },
  { damping: 17, stiffness: 170, mass: 0.8 },
];
const durFor = (i: number) => 0.55 + ((i * 7) % 5) * 0.13; // 0.55 - 1.07 dtk

// Audio: whoosh sinkron dengan komponen yang naik
const WHOOSH = [
  { t: 0.22, f: "whoosh-up-1.wav", v: 0.55, len: 0.9 },
  { t: 0.85, f: "whoosh-up-2.wav", v: 0.4, len: 0.8 },
  { t: 1.85, f: "whoosh-up-3.wav", v: 0.4, len: 1.0 },
  { t: 2.65, f: "whoosh-up-1.wav", v: 0.35, len: 0.9 },
  { t: 3.35, f: "whoosh-up-2.wav", v: 0.45, len: 0.8 },
  { t: 3.65, f: "whoosh-up-3.wav", v: 0.5, len: 1.0 },
  { t: 3.95, f: "whoosh-up-1.wav", v: 0.5, len: 0.9 },
  { t: 4.25, f: "whoosh-up-2.wav", v: 0.5, len: 0.8 },
  { t: 4.55, f: "whoosh-up-3.wav", v: 0.55, len: 1.0 },
  { t: 5.05, f: "whoosh-up-1.wav", v: 0.5, len: 0.9 },
  { t: 5.35, f: "whoosh-up-2.wav", v: 0.5, len: 0.8 },
  { t: 5.75, f: "whoosh-up-3.wav", v: 0.4, len: 1.0 },
  { t: 6.1, f: "whoosh-up-1.wav", v: 0.4, len: 0.9 },
  { t: 6.45, f: "whoosh-up-2.wav", v: 0.35, len: 0.8 },
  { t: 7.4, f: "whoosh-flip.wav", v: 0.7, len: 1.4 },
  { t: 8.95, f: "whoosh-spin.wav", v: 0.75, len: 3.2 },
  { t: 11.9, f: "whoosh-end.wav", v: 0.6, len: 2.4 },
];

// ============================================================================
// HELPER
// ============================================================================
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.45, 0, 0.2, 1);
const K = (sec: number, input: number[], out: number[]) =>
  interpolate(sec, input, out, { ...clamp, easing: EASE });

const hexA = (hex: string, a: number) => {
  if (!hex.startsWith("#")) return hex;
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

type Cam = { scale: number; tx: number; ty: number; rot: number; tilt: number };

/** Kamera virtual: push-in saat build 2D, tilt naik saat flip ke 3D, pull-out saat berputar */
const camAt = (sec: number): Cam => ({
  scale: K(sec, [0, T.flipStart, T.spinStart, T.spinEnd, T.total], [0.9, 1.0, 1.05, 0.96, 0.94]),
  tx: K(sec, [0, T.flipStart, T.total], [-50, 40, -10]),
  ty: K(sec, [0, 1.6, 3.4, 5.2, 6.8, T.flipStart, T.spinStart, T.spinEnd, T.total], [90, 60, 15, -25, -10, 0, 0, 12, 16]),
  rot: K(sec, [0, T.flipStart, T.total], [-0.8, 0.6, -0.3]),
  tilt: K(sec, [0, T.flipStart, T.flipEnd, T.spinEnd, T.total], [0, 0, 18, 11, 12]),
});

/** Putaran: 0 (tampak depan = 2D) -> FLIP ke 3D -> drift -> putar penuh -> drift akhir */
const rotAt = (sec: number, turns: number) => {
  if (sec < T.flipStart) return 0;
  if (sec < T.flipEnd)
    return interpolate(sec, [T.flipStart, T.flipEnd], [0, 328], {
      ...clamp,
      easing: Easing.bezier(0.45, 0, 0.1, 1),
    });
  const drift = interpolate(sec, [T.flipEnd, T.spinStart], [0, 5], clamp);
  const sp = interpolate(sec, [T.spinStart, T.spinEnd], [0, 360 * turns], {
    ...clamp,
    easing: Easing.bezier(0.6, 0, 0.25, 1),
  });
  const tail = interpolate(sec, [T.spinEnd, T.total], [0, 3], clamp);
  return 328 + drift + sp + tail;
};

type SceneState = { rot: number; glint: number; tilt: number };
const SceneCtx = createContext<SceneState>({ rot: 0, glint: 1, tilt: 15 });
const PartCtx = createContext<{ op: number }>({ op: 1 });
/** true = model 3D langsung tampil utuh (build sudah dilakukan di fase 2D) */
const StaticCtx = createContext(false);
/** Kontrol skala pantulan (overshoot) animasi build */
const BounceCtx = createContext(0.12);

/** Warna sisi benda putih: shading mengikuti arah normal + putaran */
const shade = (nYaw: number, rot: number) => {
  const c = Math.cos(((nYaw + rot - 35) * Math.PI) / 180);
  return `hsl(215, ${20 - 5 * c}%, ${90 + 8 * c}%)`;
};

// ============================================================================
// PRIMITIF 3D
// ============================================================================
const G: React.FC<{ t?: string; children?: React.ReactNode }> = ({ t, children }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      transformStyle: "preserve-3d",
      transform: t,
    }}
  >
    {children}
  </div>
);

type BoxProps = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  topColor?: string;
};

const Box: React.FC<BoxProps> = ({ x, y, z, w, h, d, topColor }) => {
  const { rot } = useContext(SceneCtx);
  const { op } = useContext(PartCtx);
  const base: React.CSSProperties = {
    position: "absolute",
    backfaceVisibility: "hidden",
    opacity: op,
    border: `1px solid ${THEME.edge}`,
    boxSizing: "border-box",
  };
  return (
    <G t={`translate3d(${x}px, ${y}px, ${z}px)`}>
      <div style={{ ...base, width: w, height: h, left: -w / 2, top: -h / 2, transform: `translateZ(${d / 2}px)`, background: shade(0, rot) }} />
      <div style={{ ...base, width: w, height: h, left: -w / 2, top: -h / 2, transform: `rotateY(180deg) translateZ(${d / 2}px)`, background: shade(180, rot) }} />
      <div style={{ ...base, width: d, height: h, left: -d / 2, top: -h / 2, transform: `rotateY(90deg) translateZ(${w / 2}px)`, background: shade(90, rot) }} />
      <div style={{ ...base, width: d, height: h, left: -d / 2, top: -h / 2, transform: `rotateY(-90deg) translateZ(${w / 2}px)`, background: shade(270, rot) }} />
      <div style={{ ...base, width: w, height: d, left: -w / 2, top: -d / 2, transform: `rotateX(90deg) translateZ(${h / 2}px)`, background: topColor ?? "hsl(210, 28%, 99%)" }} />
    </G>
  );
};

type GlassProps = {
  t: string;
  w: number;
  h: number;
  nYaw: number;
  gx: number;
  gy: number;
  clip?: string;
  bw?: number;
};

/** Panel kaca: tint mint + kusen putih + kilau yang bergeser sesuai sudut putar */
const Glass: React.FC<GlassProps> = ({ t, w, h, nYaw, gx, gy, clip, bw = 4 }) => {
  const { rot, glint } = useContext(SceneCtx);
  const { op } = useContext(PartCtx);
  const ang = nYaw + rot;
  const spec = Math.pow(Math.abs(Math.cos(((ang - 28) * Math.PI) / 180)), 12);
  const c = ((((ang % 180) + 180) % 180) / 180) * 200 - 50;
  const wide = Math.min(1, (0.1 + 0.8 * spec) * glint);
  const thin = Math.min(1, (0.25 + 0.7 * spec) * glint);
  const bg = [
    `linear-gradient(112deg, rgba(255,255,255,0) ${c - 16}%, rgba(255,255,255,${wide}) ${c}%, rgba(255,255,255,0) ${c + 16}%)`,
    `linear-gradient(112deg, rgba(255,255,255,0) ${c + 4}%, rgba(255,255,255,${thin}) ${c + 7}%, rgba(255,255,255,0) ${c + 9}%)`,
    `repeating-linear-gradient(90deg, ${THEME.frameLine} 0px, ${THEME.frameLine} 3px, transparent 3px, transparent ${gx}px)`,
    `repeating-linear-gradient(0deg, ${THEME.frameLine} 0px, ${THEME.frameLine} 3px, transparent 3px, transparent ${gy}px)`,
    `linear-gradient(160deg, ${THEME.glassA}, ${THEME.glassB})`,
  ].join(",");
  return (
    <div
      style={{
        position: "absolute",
        left: -w / 2,
        top: -h / 2,
        width: w,
        height: h,
        transform: t,
        opacity: op,
        clipPath: clip,
        background: bg,
        border: `${bw}px solid ${THEME.frameLine}`,
        boxSizing: "border-box",
      }}
    />
  );
};

/** Komponen bangunan naik dari bawah dengan spring (konfigurasi & durasi berbeda-beda) */
const Part: React.FC<{ at: number; dur: number; cfg: Cfg; rise?: number; children: React.ReactNode }> = ({
  at,
  dur,
  cfg,
  rise = 950,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isStatic = useContext(StaticCtx);
  const bounce = useContext(BounceCtx);
  const start = Math.round(at * fps);
  const p = isStatic ? 1 : spring({ frame: frame - start, fps, config: cfg, durationInFrames: Math.round(dur * fps) });
  const effectiveP = p <= 1 ? p : 1 + (p - 1) * bounce;
  const op = isStatic ? 1 : frame >= start ? Math.min(1, p * 3) : 0;
  return (
    <PartCtx.Provider value={{ op }}>
      <G t={`translateY(${(1 - effectiveP) * rise}px)`}>{children}</G>
    </PartCtx.Provider>
  );
};

/** Tanaman melon (billboard selalu menghadap kamera), tumbuh dengan overshoot */
const Plant: React.FC<{ x: number; z: number; at: number; seed: number }> = ({ x, z, at, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { rot, tilt } = useContext(SceneCtx);
  const isStatic = useContext(StaticCtx);
  const bounce = useContext(BounceCtx);
  const g = isStatic
    ? 1
    : spring({
      frame: frame - Math.round(at * fps),
      fps,
      config: { damping: 16 + (seed % 3) * 2, stiffness: 120, mass: 0.9 },
      durationInFrames: Math.round((0.55 + (seed % 4) * 0.1) * fps),
    });
  const effectiveG = g <= 1 ? g : 1 + (g - 1) * bounce;
  const sway = Math.sin((frame + seed * 13) / 38) * 2.2;
  return (
    <G t={`translate3d(${x}px, ${GEO.FY - 26}px, ${z}px) rotateY(${-rot}deg) rotateX(${tilt}deg)`}>
      <div
        style={{
          position: "absolute",
          left: -34,
          top: -130,
          width: 68,
          height: 130,
          transformOrigin: "50% 100%",
          transform: `scale(${Math.max(0, effectiveG)}) rotate(${sway}deg)`,
        }}
      >
        <svg viewBox="0 0 68 130" width={68} height={130}>
          <defs>
            <radialGradient id="melonSkin" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#F1F7C9" />
              <stop offset="60%" stopColor="#C9E39A" />
              <stop offset="100%" stopColor="#9CC873" />
            </radialGradient>
          </defs>
          <path d="M34 130 C34 100 32 80 34 46" stroke="#2A9A5C" strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={45} cy={106} r={18} fill="url(#melonSkin)" />
          <path d="M33 100 C40 106 40 112 35 118 M44 90 C50 100 50 112 44 122 M54 96 C58 104 56 112 52 118" stroke="rgba(255,255,255,0.55)" strokeWidth={1.2} fill="none" />
          <path d="M34 96 C14 93 6 79 8 67 C26 69 36 81 34 96Z" fill="#2FB36B" />
          <path d="M34 78 C54 74 62 60 60 48 C42 52 32 64 34 78Z" fill="#47C482" />
          <path d="M34 50 C20 40 20 22 30 12 C42 22 44 38 34 50Z" fill="#2FB36B" />
        </svg>
      </div>
    </G>
  );
};

// ============================================================================
// MODEL GREENHOUSE
// ============================================================================
const Model: React.FC<{ showSlab?: boolean }> = ({ showSlab = true }) => {
  const { W, D, H, R, FY } = GEO;
  const gableClip = `polygon(0% 100%, 100% 100%, 100% ${(R / (H + R)) * 100}%, 50% 0%, 0% ${(R / (H + R)) * 100}%)`;
  const postPos: { x: number; z: number }[] = [];
  [-1, 1].forEach((sx) => [-D / 2, 0, D / 2].forEach((z) => postPos.push({ x: (sx * W) / 2, z })));
  const beams = [
    { x: -W / 2, z: 0, w: 16, d: D + 16 },
    { x: W / 2, z: 0, w: 16, d: D + 16 },
    { x: 0, z: -D / 2, w: W + 16, d: 14 },
    { x: 0, z: D / 2, w: W + 16, d: 14 },
  ];
  const trusses: { sx: number; z: number }[] = [];
  [-D / 2, 0, D / 2].forEach((z) => [-1, 1].forEach((sx) => trusses.push({ sx, z })));
  const off = 9; // kaca atap sedikit di atas rafter
  const plants: { x: number; z: number }[] = [];
  [-125, 125].forEach((bx) => [-220, -110, 0, 110, 220].forEach((z) => plants.push({ x: bx, z })));

  return (
    <>
      {showSlab && (
        <Part at={T.slab} dur={1.1} cfg={SPR[1]} rise={700}>
          <Box x={0} y={FY + 11} z={0} w={W + 70} h={22} d={D + 70} topColor="hsl(210,30%,98%)" />
        </Part>
      )}

      {postPos.map((p, i) => (
        <Part key={`post-${i}`} at={T.posts + i * 0.13} dur={durFor(i)} cfg={SPR[i % 4]}>
          <Box x={p.x} y={FY - H / 2} z={p.z} w={16} h={H} d={16} />
        </Part>
      ))}

      {beams.map((b, i) => (
        <Part key={`beam-${i}`} at={T.beams + i * 0.15} dur={durFor(i + 2)} cfg={SPR[(i + 1) % 4]}>
          <Box x={b.x} y={WALL_TOP - 7} z={b.z} w={b.w} h={14} d={b.d} />
        </Part>
      ))}

      {trusses.map((r, i) => (
        <Part key={`truss-${i}`} at={T.rafters + i * 0.12} dur={durFor(i + 1)} cfg={SPR[(i + 2) % 4]}>
          <G t={`translate3d(${(r.sx * W) / 4}px, ${WALL_TOP - R / 2 - 6}px, ${r.z}px) rotateZ(${r.sx < 0 ? -ROOF_DEG : ROOF_DEG}deg)`}>
            <Box x={0} y={0} z={0} w={ROOF_L} h={12} d={14} />
          </G>
        </Part>
      ))}

      <Part at={T.ridge} dur={0.8} cfg={SPR[3]}>
        <Box x={0} y={APEX - 2} z={0} w={14} h={14} d={D + 16} />
      </Part>

      <Part at={T.back} dur={1.1} cfg={SPR[2]} rise={1100}>
        <Glass t={`translate3d(0px, ${FY - (H + R) / 2}px, ${-D / 2}px)`} w={W} h={H + R} nYaw={180} gx={W / 4} gy={(H + R) / 4} clip={gableClip} />
      </Part>
      <Part at={T.left} dur={1.2} cfg={SPR[0]} rise={1100}>
        <Glass t={`translate3d(${-W / 2}px, ${FY - H / 2}px, 0px) rotateY(-90deg)`} w={D} h={H} nYaw={270} gx={D / 6} gy={H / 3} />
      </Part>
      <Part at={T.right} dur={0.95} cfg={SPR[3]} rise={1100}>
        <Glass t={`translate3d(${W / 2}px, ${FY - H / 2}px, 0px) rotateY(90deg)`} w={D} h={H} nYaw={90} gx={D / 6} gy={H / 3} />
      </Part>
      <Part at={T.front} dur={1.15} cfg={SPR[1]} rise={1100}>
        <Glass t={`translate3d(0px, ${FY - (H + R) / 2}px, ${D / 2}px)`} w={W} h={H + R} nYaw={0} gx={W / 4} gy={(H + R) / 4} clip={gableClip} />
      </Part>

      <Part at={T.roofL} dur={1.1} cfg={SPR[2]} rise={1000}>
        <Glass
          t={`translate3d(${-W / 4 - off * Math.sin(ROOF_RAD)}px, ${WALL_TOP - R / 2 - off * Math.cos(ROOF_RAD)}px, 0px) rotateZ(${-ROOF_DEG}deg) rotateX(90deg)`}
          w={ROOF_L}
          h={D}
          nYaw={270}
          gx={ROOF_L / 3}
          gy={D / 6}
        />
      </Part>
      <Part at={T.roofR} dur={0.9} cfg={SPR[0]} rise={1000}>
        <Glass
          t={`translate3d(${W / 4 + off * Math.sin(ROOF_RAD)}px, ${WALL_TOP - R / 2 - off * Math.cos(ROOF_RAD)}px, 0px) rotateZ(${ROOF_DEG}deg) rotateX(90deg)`}
          w={ROOF_L}
          h={D}
          nYaw={90}
          gx={ROOF_L / 3}
          gy={D / 6}
        />
      </Part>

      <Part at={T.door} dur={0.7} cfg={SPR[3]} rise={600}>
        <Glass t={`translate3d(0px, ${FY - 98}px, ${D / 2 + 5}px)`} w={118} h={196} nYaw={0} gx={59} gy={65} bw={7} />
      </Part>

      <Part at={T.bed} dur={0.8} cfg={SPR[1]} rise={500}>
        <Box x={-125} y={FY - 14} z={0} w={116} h={28} d={D - 190} topColor={THEME.soil} />
      </Part>
      <Part at={T.bed + 0.15} dur={0.65} cfg={SPR[3]} rise={500}>
        <Box x={125} y={FY - 14} z={0} w={116} h={28} d={D - 190} topColor={THEME.soil} />
      </Part>

      {plants.map((p, i) => (
        <Plant key={`plant-${i}`} x={p.x} z={p.z} at={T.plants + i * 0.07} seed={i} />
      ))}
    </>
  );
};

const Scene3D: React.FC<{
  rot: number;
  cam: Cam;
  glint: number;
  showSlab?: boolean;
}> = ({ rot, cam, glint, showSlab = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const float = Math.sin(frame / 50) * 6; // micro-motion
  const shadowOp = interpolate(sec, [0.2, 1.2], [0, 1], clamp);
  const o3 = interpolate(sec, [T.flipStart - 0.02, T.flipStart + 0.25], [0, 1], clamp);
  if (sec < T.flipStart - 0.05) return null;
  return (
    <StaticCtx.Provider value={true}>
      <div style={{ position: "absolute", left: 960, top: 540, width: 0, height: 0, perspective: 2400, opacity: o3 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transformStyle: "preserve-3d",
            transform: `translateY(${85 + float}px) scale(${SCENE_SCALE}) rotateX(${-cam.tilt}deg)`,
          }}
        >
          <G t={`translateY(${GEO.FY + 24}px) rotateX(90deg)`}>
            <div
              style={{
                position: "absolute",
                left: -620,
                top: -620,
                width: 1240,
                height: 1240,
                opacity: shadowOp,
                background:
                  "radial-gradient(closest-side, rgba(40,60,85,0.30) 0%, rgba(40,60,85,0.14) 42%, rgba(40,60,85,0) 100%)",
              }}
            />
          </G>
          <SceneCtx.Provider value={{ rot, glint, tilt: cam.tilt }}>
            <G t={`rotateY(${rot}deg)`}>
              <Model showSlab={showSlab} />
            </G>
          </SceneCtx.Provider>
        </div>
      </div>
    </StaticCtx.Provider>
  );
};

// ============================================================================
// FASE 2D (VECTOR FLAT): elevasi depan greenhouse, dibangun dari bawah
// ============================================================================
const FRONT_K = 2400 / (2400 - GEO.D / 2); // samakan skala dengan sisi depan model 3D
const VS = { stroke: "#7F93AA", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const VWHITE = "#F7F9FC";

const Part2D: React.FC<{ at: number; dur: number; cfg: Cfg; rise?: number; children: React.ReactNode }> = ({
  at,
  dur,
  cfg,
  rise = 950,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bounce = useContext(BounceCtx);
  const start = Math.round(at * fps);
  const p = spring({ frame: frame - start, fps, config: cfg, durationInFrames: Math.round(dur * fps) });
  const effectiveP = p <= 1 ? p : 1 + (p - 1) * bounce;
  return (
    <g transform={`translate(0 ${(1 - effectiveP) * rise})`} opacity={frame >= start ? Math.min(1, p * 3) : 0}>
      {children}
    </g>
  );
};

const PlantArt: React.FC = () => (
  <g>
    <path d="M34 130 C34 100 32 80 34 46" stroke="#2A9A5C" strokeWidth={4} fill="none" strokeLinecap="round" />
    <circle cx={45} cy={106} r={18} fill="#C9E39A" stroke="#7FA85C" strokeWidth={2} />
    <path d="M33 100 C40 106 40 112 35 118 M44 90 C50 100 50 112 44 122 M54 96 C58 104 56 112 52 118" stroke="rgba(255,255,255,0.7)" strokeWidth={1.4} fill="none" />
    <path d="M34 96 C14 93 6 79 8 67 C26 69 36 81 34 96Z" fill="#2FB36B" />
    <path d="M34 78 C54 74 62 60 60 48 C42 52 32 64 34 78Z" fill="#47C482" />
    <path d="M34 50 C20 40 20 22 30 12 C42 22 44 38 34 50Z" fill="#2FB36B" />
  </g>
);

const Plant2D: React.FC<{ x: number; at: number; seed: number }> = ({ x, at, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bounce = useContext(BounceCtx);
  const g = spring({
    frame: frame - Math.round(at * fps),
    fps,
    config: { damping: 16 + (seed % 3) * 2, stiffness: 120, mass: 0.9 },
    durationInFrames: Math.round((0.55 + (seed % 4) * 0.1) * fps),
  });
  const effectiveG = g <= 1 ? g : 1 + (g - 1) * bounce;
  const sway = Math.sin((frame + seed * 13) / 38) * 2.2;
  return (
    <g transform={`translate(${x} ${GEO.FY - 26}) rotate(${sway}) scale(${Math.max(0, effectiveG) * 0.9})`}>
      <g transform="translate(-34 -130)">
        <PlantArt />
      </g>
    </g>
  );
};

const Scene2D: React.FC<{ showSlab?: boolean }> = ({ showSlab = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  if (sec > T.flipStart + 0.3) return null;
  const { W, H, FY } = GEO;
  const o2 = interpolate(sec, [T.flipStart, T.flipStart + 0.25], [1, 0], clamp);
  const float = Math.sin(frame / 50) * 6;
  const shadowOp = interpolate(sec, [0.2, 1.2], [0, 1], clamp);
  const glass = "url(#glass2d)";
  const wallXs = [-W / 2 + 8, -W / 6, W / 6, W / 2 - 8];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: o2 }}>
      <defs>
        <linearGradient id="glass2d" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(104,176,186,0.42)" />
          <stop offset="100%" stopColor="rgba(176,220,226,0.2)" />
        </linearGradient>
      </defs>
      <g transform={`translate(960 ${540 + FRONT_K * (85 + float)}) scale(${SCENE_SCALE * FRONT_K})`}>
        <ellipse cx={0} cy={FY + 30} rx={380} ry={22} fill="rgba(40,60,85,0.16)" opacity={shadowOp} />

        {/* bedengan + tanaman (di belakang kaca) */}
        <Part2D at={T.bed} dur={0.8} cfg={SPR[1]} rise={500}>
          <rect x={-183} y={FY - 28} width={116} height={28} rx={4} fill={THEME.soil} {...VS} />
        </Part2D>
        <Part2D at={T.bed + 0.15} dur={0.65} cfg={SPR[3]} rise={500}>
          <rect x={67} y={FY - 28} width={116} height={28} rx={4} fill={THEME.soil} {...VS} />
        </Part2D>
        {[-155, -95, 95, 155].map((x, i) => (
          <Plant2D key={`p2-${i}`} x={x} at={T.plants + i * 0.1} seed={i} />
        ))}

        {/* lantai */}
        {showSlab && (
          <Part2D at={T.slab} dur={1.1} cfg={SPR[1]} rise={700}>
            <rect x={-(W + 70) / 2} y={FY} width={W + 70} height={22} rx={6} fill={VWHITE} {...VS} />
          </Part2D>
        )}

        {/* kaca gable + dinding */}
        <Part2D at={T.front} dur={1.15} cfg={SPR[1]} rise={1100}>
          <polygon points={`${-W / 2 + 8},${WALL_TOP - 14} ${W / 2 - 8},${WALL_TOP - 14} 0,${APEX + 12}`} fill={glass} stroke={VWHITE} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M0 ${APEX + 12} V${WALL_TOP - 14}`} stroke={VWHITE} strokeWidth={4} />
        </Part2D>
        {[0, 1, 2].map((i) => (
          <Part2D key={`wall-${i}`} at={[T.back, T.left, T.right][i]} dur={[1.1, 1.2, 0.95][i]} cfg={SPR[[2, 0, 3][i]]} rise={1100}>
            <rect x={wallXs[i]} y={WALL_TOP} width={wallXs[i + 1] - wallXs[i]} height={H} fill={glass} stroke={VWHITE} strokeWidth={4} />
            <path d={`M${wallXs[i] + 18} ${FY - 12} L${wallXs[i] + 60} ${WALL_TOP + 12}`} stroke="rgba(255,255,255,0.65)" strokeWidth={9} strokeLinecap="round" />
            <path d={`M${wallXs[i] + 6} ${WALL_TOP + H / 2} H${wallXs[i + 1] - 6}`} stroke={VWHITE} strokeWidth={3} />
          </Part2D>
        ))}

        {/* rangka: tiang, balok, rafter, ridge */}
        {[-1, 1].map((sx, i) => (
          <Part2D key={`post2-${i}`} at={T.posts + i * 0.13} dur={durFor(i)} cfg={SPR[i % 4]}>
            <rect x={(sx * W) / 2 - 8} y={WALL_TOP} width={16} height={H} rx={3} fill={VWHITE} {...VS} />
          </Part2D>
        ))}
        <Part2D at={T.beams} dur={durFor(2)} cfg={SPR[1]}>
          <rect x={-W / 2 - 8} y={WALL_TOP - 14} width={W + 16} height={14} rx={3} fill={VWHITE} {...VS} />
        </Part2D>
        {[-1, 1].map((sx, i) => (
          <Part2D key={`raft2-${i}`} at={T.rafters + i * 0.12} dur={durFor(i + 1)} cfg={SPR[(i + 2) % 4]}>
            <line x1={(sx * W) / 2} y1={WALL_TOP - 12} x2={0} y2={APEX - 2} stroke={VS.stroke} strokeWidth={16} strokeLinecap="round" />
            <line x1={(sx * W) / 2} y1={WALL_TOP - 12} x2={0} y2={APEX - 2} stroke={VWHITE} strokeWidth={10} strokeLinecap="round" />
          </Part2D>
        ))}
        <Part2D at={T.ridge} dur={0.8} cfg={SPR[3]}>
          <circle cx={0} cy={APEX - 2} r={10} fill={VWHITE} {...VS} />
        </Part2D>

        {/* kaca atap (pita miring di atas rafter) */}
        <Part2D at={T.roofL} dur={1.1} cfg={SPR[2]} rise={1000}>
          <line x1={-W / 2 - 10} y1={WALL_TOP - 24} x2={-4} y2={APEX - 14} stroke="rgba(104,176,186,0.65)" strokeWidth={9} strokeLinecap="round" />
          <line x1={-W / 2 - 10} y1={WALL_TOP - 27} x2={-4} y2={APEX - 17} stroke="rgba(255,255,255,0.8)" strokeWidth={2.5} strokeLinecap="round" />
        </Part2D>
        <Part2D at={T.roofR} dur={0.9} cfg={SPR[0]} rise={1000}>
          <line x1={W / 2 + 10} y1={WALL_TOP - 24} x2={4} y2={APEX - 14} stroke="rgba(104,176,186,0.65)" strokeWidth={9} strokeLinecap="round" />
          <line x1={W / 2 + 10} y1={WALL_TOP - 27} x2={4} y2={APEX - 17} stroke="rgba(255,255,255,0.8)" strokeWidth={2.5} strokeLinecap="round" />
        </Part2D>

        {/* pintu */}
        <Part2D at={T.door} dur={0.7} cfg={SPR[3]} rise={600}>
          <rect x={-59} y={FY - 196} width={118} height={196} rx={4} fill={glass} stroke={VS.stroke} strokeWidth={10} />
          <rect x={-59} y={FY - 196} width={118} height={196} rx={4} fill="none" stroke={VWHITE} strokeWidth={6} />
          <path d={`M0 ${FY - 196} V${FY} M-56 ${FY - 98} H56`} stroke={VWHITE} strokeWidth={3} />
          <circle cx={40} cy={FY - 96} r={5} fill={VS.stroke} />
        </Part2D>
      </g>
    </svg>
  );
};

// ============================================================================
// BACKGROUND (3 layer + glow interaktif) & DOODLE
// ============================================================================
const Particles: React.FC<{ count: number; green: string; gold: string; cam: Cam }> = ({ count, green, gold, cam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = [green, gold, THEME.slate];
  let kick = 0;
  for (const w of WHOOSH) {
    const dt = frame - w.t * fps;
    if (dt > 0) kick += 70 * (1 - Math.exp(-dt / 16)); // partikel "tersedot" naik tiap whoosh
  }
  const items: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const rx = random(`px-${i}`);
    const ry = random(`py-${i}`);
    const rs = random(`ps-${i}`);
    const rv = random(`pv-${i}`);
    const rk = random(`pk-${i}`);
    const size = 3 + rs * 8;
    const spd = 0.12 + rv * 0.5;
    const y = ((((ry * 1080 - frame * spd - kick * (0.4 + spd)) % 1180) + 1180) % 1180) - 50;
    const x = rx * 1920 + Math.sin(frame / (45 + rv * 40) + i) * 14 + cam.tx * (0.2 + rs * 0.3);
    const col = colors[i % 3];
    const op = 0.28 + 0.4 * rs + 0.12 * Math.sin(frame / 20 + i);
    const kind = Math.floor(rk * 4);
    const rotD = (frame * (rv - 0.3) * 2 + i * 40) % 360;
    items.push(
      <g key={i} transform={`translate(${x},${y}) rotate(${rotD})`} opacity={op}>
        {kind === 0 && <circle r={size * 0.7} fill={col} />}
        {kind === 1 && <circle r={size} fill="none" stroke={col} strokeWidth={1.6} />}
        {kind === 2 && <path d={`M${-size} 0H${size}M0 ${-size}V${size}`} stroke={col} strokeWidth={1.8} strokeLinecap="round" />}
        {kind === 3 && <path d={`M${-size * 1.6} 0H${size * 1.6}`} stroke={col} strokeWidth={2} strokeLinecap="round" />}
      </g>,
    );
  }
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {items}
    </svg>
  );
};

const Streaks: React.FC<{ green: string }> = ({ green }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines: React.ReactNode[] = [];
  WHOOSH.forEach((w, ei) => {
    const dt = frame - w.t * fps;
    const dur = 0.8 * fps;
    if (dt < 0 || dt > dur) return;
    const p = 1 - Math.pow(1 - dt / dur, 3);
    for (let k = 0; k < 4; k++) {
      const x = 96 + random(`sx-${ei}-${k}`) * (1920 - 192);
      const len = 160 + random(`sl-${ei}-${k}`) * 240;
      const head = 1120 - p * (1080 + len + 300);
      lines.push(
        <line
          key={`${ei}-${k}`}
          x1={x}
          x2={x}
          y1={head}
          y2={head + len}
          stroke={k % 2 === 0 ? green : THEME.slate}
          strokeWidth={2 + random(`sw-${ei}-${k}`) * 2}
          strokeLinecap="round"
          opacity={Math.sin(Math.PI * (dt / dur)) * 0.35}
        />,
      );
    }
  });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
      {lines}
    </svg>
  );
};

const OrbitRing: React.FC<{ rot: number; gold: string; cam: Cam }> = ({ rot, gold, cam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const pin = interpolate(sec, [T.spinStart - 0.3, T.spinStart + 0.8], [0, 1], { ...clamp, easing: EASE });
  const pout = interpolate(sec, [T.spinEnd + 0.1, T.spinEnd + 0.8], [1, 0], clamp);
  const o = pin * pout;
  if (o <= 0.001) return null;
  const rx = 780 * (0.6 + 0.4 * pin);
  const ry = 190 * (0.6 + 0.4 * pin);
  const th = ((rot + 90) * Math.PI) / 180;
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${cam.ty * 0.4}px)` }}
    >
      <ellipse
        cx={960}
        cy={800}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={THEME.slate}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="2 16"
        strokeDashoffset={-frame * 3}
        opacity={0.7 * o}
      />
      <circle cx={960 + rx * Math.cos(th)} cy={800 + ry * Math.sin(th)} r={18} fill={gold} opacity={0.25 * o} />
      <circle cx={960 + rx * Math.cos(th)} cy={800 + ry * Math.sin(th)} r={8} fill={gold} opacity={o} />
    </svg>
  );
};

const Background: React.FC<{ p: MelonGreenhouseProps; cam: Cam; rot: number }> = ({ p, cam, rot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const hue = K(sec, [0, T.flipStart, T.total], [0, -12, 8]); // hue shift <= 20 derajat
  const glowY = K(sec, [0.3, 1.5, 3, 4.2, 5.4, 6.5, T.flipStart], [800, 640, 520, 560, 430, 560, 560]);
  const glowA = K(sec, [0, 2, 7, T.flipStart, T.total], [0.05, 0.14, 0.2, 0.28, 0.18]);
  const flash = interpolate(sec, [T.flipStart - 0.1, T.flipStart + 0.15, T.flipStart + 1.1], [0, 1, 0], clamp);
  const gridShift = (((frame * 0.2) % 90) + 90) % 90;
  return (
    <AbsoluteFill>
      {/* Layer 1: base gradient */}
      {!p.transparentBg && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(165deg, ${p.bgTop} 0%, ${p.bgBottom} 100%)`,
            filter: `hue-rotate(${hue}deg)`,
          }}
        />
      )}
      {/* Glow di belakang elemen aktif */}
      {p.showBackdropGlow && (
        <AbsoluteFill
          style={{
            background: [
              `radial-gradient(ellipse 820px 560px at 50% ${glowY}px, rgba(255,255,255,0.85), rgba(255,255,255,0) 70%)`,
              `radial-gradient(ellipse 560px 380px at 50% ${glowY + 120}px, ${hexA(p.accentGreen, glowA)}, rgba(0,0,0,0) 75%)`,
              `radial-gradient(ellipse 700px 460px at 50% 560px, ${hexA(p.accentGold, 0.35 * flash)}, rgba(0,0,0,0) 72%)`,
            ].join(","),
          }}
        />
      )}
      {/* Layer 2: grid tipis (0.5px, opacity 0.1) dengan parallax */}
      {p.showGrid && (
        <AbsoluteFill
          style={{
            transform: `translate(${cam.tx * 0.3}px, ${cam.ty * 0.3}px)`,
            WebkitMaskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, black 20%, transparent 100%)",
            maskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, black 20%, transparent 100%)",
          }}
        >
          <svg width={2200} height={1300} style={{ position: "absolute", left: -140 + gridShift, top: -110 + gridShift * 0.5 }}>
            <defs>
              <pattern id="melonGrid" width={90} height={90} patternUnits="userSpaceOnUse">
                <path d="M90 0H0V90" fill="none" stroke="#5B6F86" strokeWidth={0.5} />
              </pattern>
            </defs>
            <rect x={-90} y={-90} width={2400} height={1500} fill="url(#melonGrid)" opacity={0.1} />
          </svg>
        </AbsoluteFill>
      )}
      {/* Layer 3: partikel, streak, orbit */}
      <Particles count={p.particleCount} green={p.accentGreen} gold={p.accentGold} cam={cam} />
      <Streaks green={p.accentGreen} />
      <OrbitRing rot={rot} gold={p.accentGold} cam={cam} />
    </AbsoluteFill>
  );
};

const Draw: React.FC<{
  d: string;
  at: number;
  dur: number;
  color: string;
  w?: number;
  out?: number;
  phase?: number;
}> = ({ d, at, dur, color, w = 4, out, phase = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const p = interpolate(sec, [at, at + dur], [0, 1], { ...clamp, easing: EASE });
  const fade = out === undefined ? 1 : interpolate(sec, [out, out + 0.6], [1, 0], clamp);
  return (
    <g transform={`translate(0, ${Math.sin(frame / 40 + phase) * 4})`}>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
        opacity={p > 0.001 ? fade : 0}
      />
    </g>
  );
};

const Pop: React.FC<{ x: number; y: number; at: number; out?: number; spin?: number; children: React.ReactNode }> = ({
  x,
  y,
  at,
  out,
  spin = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const s = spring({
    frame: frame - Math.round(at * fps),
    fps,
    config: { damping: 9, stiffness: 150, mass: 0.8 },
    durationInFrames: Math.round(0.6 * fps),
  });
  const tw = 1 + 0.12 * Math.sin(frame / 14 + x);
  const fade = out === undefined ? 1 : interpolate(sec, [out, out + 0.6], [1, 0], clamp);
  return (
    <g
      transform={`translate(${x}, ${y + Math.sin(frame / 36 + y) * 6}) rotate(${spin * frame * 0.3}) scale(${Math.max(0, s) * tw})`}
      opacity={fade}
    >
      {children}
    </g>
  );
};

const SPARK = "M0 -22 C2 -8 8 -2 22 0 C8 2 2 8 0 22 C-2 8 -8 2 -22 0 C-8 -2 -2 -8 0 -22Z";

const Doodles: React.FC<{ p: MelonGreenhouseProps; cam: Cam }> = ({ p, cam }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const g = p.accentGreen;
  const au = p.accentGold;
  const sl = THEME.slate;
  const outAt = T.total - 0.5;
  const ringT = (i: number) => (sec - (T.flipStart + i * 0.1)) / 1.1;
  const isFull = p.doodleMode === "full";

  return (
    <AbsoluteFill
      style={{ transform: `translate(${cam.tx * 1.4}px, ${cam.ty * 1.4}px) scale(${1 + (cam.scale - 1) * 1.4})` }}
    >
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {/* Garis doodle dekoratif samping (hanya aktif jika mode "full") */}
        {isFull && (
          <>
            {/* garis bergelombang di sisi bangunan */}
            <Draw d="M 150 820 q 28 -26 56 0 t 56 0 t 56 0 t 56 0" at={0.6} dur={1.0} color={sl} out={outAt} />
            <Draw d="M 1500 780 q 28 -26 56 0 t 56 0 t 56 0 t 56 0" at={1.0} dur={1.2} color={g} out={outAt} phase={2} />
            {/* spiral */}
            <Draw d="M 300 250 c 40 -50 120 -20 100 40 c -15 40 -80 40 -85 -5 c -3 -25 30 -35 45 -15" at={2.0} dur={1.2} color={g} out={outAt} phase={1} />
            {/* tunas */}
            <Draw d="M 1570 400 c 0 -60 0 -100 6 -140" at={3.0} dur={0.6} color={g} out={outAt} phase={3} />
            <Draw d="M 1573 330 c 40 -10 70 -40 70 -75 c -45 5 -75 35 -70 75" at={3.35} dur={0.7} color={g} out={outAt} phase={3} />
            <Draw d="M 1574 290 c -35 -5 -60 -30 -62 -62 c 40 2 65 25 62 62" at={3.6} dur={0.8} color={g} out={outAt} phase={3} />
            {/* garis gerak kiri-kanan saat berputar */}
            <Draw d="M 200 430 q 80 -30 160 0" at={T.spinStart + 0.1} dur={0.7} color={sl} out={T.spinEnd - 0.2} phase={1} />
            <Draw d="M 230 500 q 70 -26 140 0" at={T.spinStart + 0.25} dur={0.6} color={g} out={T.spinEnd - 0.2} phase={2} />
            <Draw d="M 1560 430 q 80 -30 160 0" at={T.spinStart + 0.2} dur={0.7} color={g} out={T.spinEnd - 0.2} phase={3} />
            <Draw d="M 1550 500 q 70 -26 140 0" at={T.spinStart + 0.35} dur={0.6} color={sl} out={T.spinEnd - 0.2} phase={4} />
          </>
        )}

        {/* Tanda pop aksen minimal & rapi */}
        <Pop x={420} y={520} at={2.4} out={outAt}>
          <path d="M-14 0H14M0 -14V14" stroke={au} strokeWidth={4} strokeLinecap="round" />
        </Pop>
        <Pop x={1500} y={560} at={4.2} out={outAt}>
          <path d="M-14 0H14M0 -14V14" stroke={sl} strokeWidth={4} strokeLinecap="round" />
        </Pop>
        {isFull && (
          <>
            <Pop x={1280} y={200} at={3.1} out={outAt}>
              <circle r={12} fill="none" stroke={g} strokeWidth={4} />
            </Pop>
            <Pop x={250} y={640} at={4.9} out={outAt}>
              <circle r={10} fill="none" stroke={au} strokeWidth={4} />
            </Pop>
            <Pop x={640} y={900} at={5.5} out={outAt}>
              <path d="M-14 0H14M0 -14V14" stroke={g} strokeWidth={4} strokeLinecap="round" />
            </Pop>
          </>
        )}

        {/* Kilau bintang elegan */}
        <Pop x={560} y={300} at={5.6} out={outAt} spin={0.4}>
          <path d={SPARK} fill={au} />
        </Pop>
        <Pop x={1380} y={330} at={5.9} out={outAt} spin={-0.4}>
          <path d={SPARK} fill={g} transform="scale(0.8)" />
        </Pop>
        <Pop x={960} y={170} at={5.4} out={outAt} spin={0.2}>
          <path d={SPARK} fill={au} transform="scale(1.4)" />
        </Pop>
        {isFull && (
          <>
            <Pop x={1450} y={700} at={6.3} out={outAt} spin={0.3}>
              <path d={SPARK} fill={au} transform="scale(1.2)" />
            </Pop>
            <Pop x={470} y={700} at={6.6} out={outAt} spin={-0.3}>
              <path d={SPARK} fill={g} transform="scale(0.9)" />
            </Pop>
          </>
        )}

        {/* Swoosh + panah di bawah saat berputar */}
        <Draw d="M 320 760 C 420 960 1500 960 1600 760" at={T.spinStart - 0.2} dur={1.0} color={au} w={5} out={T.spinEnd} />
        <Draw d="M 1600 760 l -26 -4 M 1600 760 l 6 -26" at={T.spinStart + 0.7} dur={0.4} color={au} w={5} out={T.spinEnd} />

        {/* Cincin ledakan saat klimaks (flash) */}
        {[0, 1, 2].map((i) => {
          const t = ringT(i);
          if (t < 0 || t > 1) return null;
          const e = 1 - Math.pow(1 - t, 3);
          return (
            <circle
              key={`ring-${i}`}
              cx={960}
              cy={600}
              r={120 + e * 520}
              fill="none"
              stroke={i === 1 ? au : g}
              strokeWidth={Math.max(0.5, 6 * (1 - t))}
              opacity={0.55 * (1 - t)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='7' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

// ============================================================================
// KOMPOSISI UTAMA
// ============================================================================
export const MelonGreenhouseVideo: React.FC<MelonGreenhouseProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const cam = camAt(sec);
  const rot = rotAt(sec, props.spinTurns);

  return (
    <BounceCtx.Provider value={props.buildBounce}>
      <AbsoluteFill
        style={{
          backgroundColor: props.transparentBg ? "transparent" : props.bgBottom,
          overflow: "hidden",
        }}
      >
        <Background p={props} cam={cam} rot={rot} />

        {/* Kamera virtual membungkus seluruh isi scene */}
        <AbsoluteFill
          style={{ transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale}) rotate(${cam.rot}deg)` }}
        >
          <Scene2D showSlab={props.showSlab} />
          <Scene3D rot={rot} cam={cam} glint={props.glintIntensity} showSlab={props.showSlab} />
        </AbsoluteFill>

        {props.doodleMode !== "none" && <Doodles p={props} cam={cam} />}

        {/* Vignette lembut (hanya dirender bila tidak transparan) */}
        {!props.transparentBg && (
          <AbsoluteFill
            style={{
              background:
                "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(120,140,165,0) 55%, rgba(120,140,165,0.2) 100%)",
            }}
          />
        )}
        {/* Grain (hanya dirender bila tidak transparan) */}
        {!props.transparentBg && (
          <AbsoluteFill style={{ backgroundImage: GRAIN, opacity: 0.035, mixBlendMode: "multiply" }} />
        )}

        {/* Audio whoosh */}
        {WHOOSH.map((w, i) => (
          <Sequence key={`sfx-${i}`} from={Math.round(w.t * fps)} durationInFrames={Math.round(w.len * fps)} premountFor={fps}>
            <Audio src={staticFile(w.f)} volume={w.v * props.audioVolume} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </BounceCtx.Provider>
  );
};
