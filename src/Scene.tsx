import React, { useMemo } from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  Easing,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

// ============================================================================
// ⚙️ PARAMETER KONTROL VIDEO (DISESUAIKAN DI REMOTION STUDIO)
// ============================================================================
export const posVideoSchema = z.object({
  // --- WARNA & TEMA (IPS & AMOLED) ---
  primaryColor: zColor().default("#00E587"),    // Hijau neon holographic
  secondaryColor: zColor().default("#00A86B"),  // Deep jade
  accentGold: zColor().default("#FBBF24"),      // Art Deco emas
  accentCyan: zColor().default("#06B6D4"),      // HUD cyan
  accentRed: zColor().default("#F43F5E"),       // Alert merah
  bgDark: zColor().default("#050A0A"),          // OLED black
  bgElevated: zColor().default("#0A1414"),      // Surface layer
  cardBorderColor: zColor().default("rgba(0, 229, 135, 0.28)"),

  // --- STYLE ANIMASI ---
  enableHolographicScan: z.boolean().default(true),  // Scanline laser di kartu
  enableBlueprintHud: z.boolean().default(true),     // Crosshair CAD & telemetri
  enableKineticType: z.boolean().default(true),      // TypeThatMoves per-kata
  kineticMotionIntensity: z.number().default(1.0),   // 0.5=halus 1.5=ekspresif kinetic text
  hologramGlowIntensity: z.number().default(1.0),    // Pendaran glow hologram (0-2)

  // --- KAMERA & GRID ---
  cameraMotionIntensity: z.number().default(1.0),    // Multiplier gerak kamera global (0.5=halus, 1.5=agresif)
  gridOpacity: z.number().default(0.12),             // Grid blueprint (<0.5px rule)
  particleCount: z.number().default(22),             // Jumlah partikel ambient
  currencySymbol: z.string().default("Rp"),
});

export type PosVideoProps = z.infer<typeof posVideoSchema>;

// ============================================================================
// HELPER: EASING UTILITIES (Short, reusable)
// ============================================================================

/** Elastic spring dengan overshoot — lebih hidup dari spring biasa */
const elasticSpring = (
  frame: number,
  fps: number,
  delay: number,
  config: { damping?: number; stiffness?: number; overshootClamping?: boolean } = {},
) =>
  spring({
    frame: frame - delay,
    fps,
    config: {
      damping: config.damping ?? 11,
      stiffness: config.stiffness ?? 130,
      overshootClamping: config.overshootClamping ?? false,
    },
  });

/** Smooth ease-out cubic untuk kamera (lebih halus dari linear) */
const smoothCam = (
  frame: number,
  inputRange: number[],
  outputRange: number[],
) =>
  interpolate(frame, inputRange, outputRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

// ============================================================================
// HUD CORNERS (Blueprint CAD Bracket)
// ============================================================================
const HudCornerBrackets: React.FC<{
  color?: string;
  size?: number;
  offset?: number;
  opacity?: number;
}> = ({ color = "#00E587", size = 12, offset = -6, opacity = 0.7 }) => (
  <div style={{ position: "absolute", inset: offset, pointerEvents: "none", opacity }}>
    {[
      { top: 0, left: 0, borderTop: `1.5px solid ${color}`, borderLeft: `1.5px solid ${color}` },
      { top: 0, right: 0, borderTop: `1.5px solid ${color}`, borderRight: `1.5px solid ${color}` },
      { bottom: 0, left: 0, borderBottom: `1.5px solid ${color}`, borderLeft: `1.5px solid ${color}` },
      { bottom: 0, right: 0, borderBottom: `1.5px solid ${color}`, borderRight: `1.5px solid ${color}` },
    ].map((s, i) => (
      <div key={i} style={{ position: "absolute", width: size, height: size, ...s } as React.CSSProperties} />
    ))}
  </div>
);

// ============================================================================
// HOLOGRAPHIC SCAN BEAM
// ============================================================================
const HolographicScanBeam: React.FC<{
  frame: number;
  color?: string;
  speed?: number;
  intensity?: number;
}> = ({ frame, color = "#00E587", speed = 1.2, intensity = 1.0 }) => {
  const scanY = ((frame * speed * 2) % 180) - 40;
  return (
    <div
      style={{
        position: "absolute",
        top: `${scanY}%`,
        left: 0,
        right: 0,
        height: "28%",
        background: `linear-gradient(180deg, rgba(0,0,0,0) 0%, ${color}22 50%, rgba(0,0,0,0) 100%)`,
        borderTop: `1px solid ${color}88`,
        pointerEvents: "none",
        opacity: 0.65 * intensity,
        zIndex: 4,
        mixBlendMode: "screen" as const,
      }}
    />
  );
};

// ============================================================================
// KINETIC WORD (TypeThatMoves — Staggered Per-Kata)
// ============================================================================
const KineticWord: React.FC<{
  text: string;
  index: number;
  frame: number;
  fps: number;
  color?: string;
  gradient?: string;
  fontSize?: number;
  fontWeight?: number;
  delayBase?: number;
  intensity?: number;
  direction?: "up" | "left" | "right";
}> = ({
  text,
  index,
  frame,
  fps,
  color = "#FFFFFF",
  gradient,
  fontSize = 62,
  fontWeight = 800,
  delayBase = 6,
  intensity = 1.0,
  direction = "up",
}) => {
  const wordDelay = delayBase + index * 5;
  // Elastic overshoot agar kata "bounce" sedikit melewati posisi akhir
  const s = elasticSpring(frame, fps, wordDelay, { damping: 11, stiffness: 140 });

  const dist = 65 * intensity;
  const tx = direction === "left" ? -(1 - s) * dist : direction === "right" ? (1 - s) * dist : 0;
  const ty = direction === "up" ? (1 - s) * dist : 0;
  const skewX = direction === "up" ? (1 - s) * (-8 * intensity) : 0;
  const opacity = interpolate(s, [0, 0.3, 1], [0, 0.8, 1]);

  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: 6 }}>
      <span
        style={{
          display: "inline-block",
          transform: `translate3d(${tx}px, ${ty}px, 0) skewX(${skewX}deg)`,
          opacity,
          color: gradient ? "transparent" : color,
          backgroundImage: gradient,
          WebkitBackgroundClip: gradient ? "text" : undefined,
          WebkitTextFillColor: gradient ? "transparent" : undefined,
          fontSize,
          fontWeight,
          lineHeight: 1.1,
          fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
          letterSpacing: "-0.03em",
          marginRight: "0.28em",
        }}
      >
        {text}
      </span>
    </span>
  );
};

// ============================================================================
// BACKGROUND: BLUEPRINT GRID + AMBIENT PARTICLES
// ============================================================================
const InteractiveBackground: React.FC<{
  frame: number;
  primaryColor: string;
  gridOpacity: number;
  bgDark: string;
  particleCount: number;
  enableBlueprintHud: boolean;
}> = ({ frame, primaryColor, gridOpacity, bgDark, particleCount, enableBlueprintHud }) => {
  const gridShiftY = (frame * 0.35) % 60;
  const gridShiftX = (frame * 0.15) % 60;

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }).map((_, i) => {
      const seed = (i * 97) % 100;
      return {
        id: i,
        x: (seed * 19.2) % 1920,
        y: ((i * 137) % 108) * 10,
        size: 3 + (i % 4) * 2,
        speed: 0.25 + (i % 3) * 0.2,
      };
    });
  }, [particleCount]);

  const glowPulse = 1 + Math.sin(frame * 0.04) * 0.07;

  return (
    <AbsoluteFill style={{ backgroundColor: bgDark, overflow: "hidden", zIndex: 0 }}>
      {/* Radial Glow */}
      <div
        style={{
          position: "absolute", top: "20%", left: "48%",
          width: 950, height: 950,
          transform: `translate(-50%, -50%) scale(${glowPulse})`,
          background: `radial-gradient(circle, ${primaryColor}18 0%, rgba(5,10,10,0) 70%)`,
          filter: "blur(70px)", pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute", bottom: "-5%", right: "12%",
          width: 650, height: 650,
          background: `radial-gradient(circle, rgba(6,182,212,0.10) 0%, rgba(5,10,10,0) 70%)`,
          filter: "blur(80px)", pointerEvents: "none",
        }}
      />

      {/* Blueprint Grid */}
      <svg
        width="100%" height="100%"
        style={{ position: "absolute", inset: 0, opacity: gridOpacity, pointerEvents: "none" }}
      >
        <defs>
          <pattern
            id="blueprintGrid" width="60" height="60"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${gridShiftX}, ${gridShiftY})`}
          >
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke={primaryColor} strokeWidth="0.4" strokeDasharray="2, 5" />
            <circle cx="30" cy="30" r="0.6" fill={primaryColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#blueprintGrid)" />
      </svg>

      {/* HUD Telemetry */}
      {enableBlueprintHud && (
        <>
          <div style={{
            position: "absolute", top: 24, left: 40, fontSize: 11,
            fontFamily: "monospace", color: `${primaryColor}88`, letterSpacing: 2,
          }}>
            [SYSTEM::POS_ENGINE_v4.2] [FPS::60.0_STABLE] [RES::1920x1080_FHD]
          </div>
          <div style={{
            position: "absolute", top: 24, right: 40, fontSize: 11,
            fontFamily: "monospace", color: `${primaryColor}88`, letterSpacing: 2,
          }}>
            [STATUS: CONNECTED] [LATENCY: 12ms] [FLOOR_SYNC: ACTIVE]
          </div>
        </>
      )}

      {/* Partikel */}
      {particles.map((p) => {
        const curY = (p.y - frame * p.speed + 1200) % 1150 - 50;
        const op = 0.2 + Math.sin((frame + p.id * 10) * 0.05) * 0.18;
        return (
          <div
            key={p.id}
            style={{
              position: "absolute", left: p.x, top: curY,
              width: p.size, height: p.size, borderRadius: "50%",
              backgroundColor: primaryColor, opacity: op,
              boxShadow: `0 0 ${p.size * 2}px ${primaryColor}`,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ============================================================================
// CAMERA RIG — Now with perspective breathing
// ============================================================================
const CameraRig: React.FC<{
  children: React.ReactNode;
  zoom?: number;
  panX?: number;
  panY?: number;
  rotateY?: number;
  rotateX?: number;
  perspective?: number;
}> = ({
  children,
  zoom = 1,
  panX = 0,
  panY = 0,
  rotateY = 0,
  rotateX = 0,
  perspective = 1300,
}) => (
  <AbsoluteFill style={{ perspective, overflow: "hidden" }}>
    <div
      style={{
        width: "100%", height: "100%",
        display: "flex", alignItems: "center", justifyContent: "center",
        transform: `scale(${zoom}) translate3d(${panX}px, ${panY}px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transformOrigin: "center center",
        willChange: "transform",
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

// ============================================================================
// SCENE 1: HOOK & INTRO (HOLOGRAPHIC + TYPETHATMOVES)
// 0 - 270 frame (4.5 detik)
// Kamera: Dramatic zoom-in saat text muncul, lalu drift ke kartu tablet
// Entrance: Badge slide-right, Heading per-kata multi-direction, Card 3D unfold
// Exit: Holographic warp-up dengan rotateX tilt (UNIK Scene 1)
// ============================================================================
export const Scene1Intro: React.FC<PosVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ci = props.cameraMotionIntensity;

  // === KAMERA REAKTIF: 4 fase yang mengikuti konten ===
  // Fase 1 (0-30): Zoom-in cepat saat badge & text pertama masuk
  // Fase 2 (30-90): Drift pelan ke kiri ikut heading yang muncul per-kata
  // Fase 3 (90-180): Pan ke kanan saat tablet card muncul (kamera ikut konten)
  // Fase 4 (180-240): Stabilize dengan gentle breathing
  const cameraZoom = interpolate(
    frame, [0, 30, 90, 180, 240],
    [0.88, 1.02, 1.0, 1.04, 1.03].map((v) => 1 + (v - 1) * ci),
    { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) },
  );
  const cameraPanX = interpolate(
    frame, [0, 30, 90, 180, 240],
    [0, -15 * ci, -25 * ci, 20 * ci, 15 * ci],
    { extrapolateRight: "clamp" },
  );
  const cameraPanY = interpolate(
    frame, [0, 30, 120, 200, 240],
    [30 * ci, 12 * ci, -5 * ci, -12 * ci, -8 * ci],
    { extrapolateRight: "clamp" },
  );
  // Kamera breathing halus (micro-rotate)
  const cameraBreathX = Math.sin(frame * 0.025) * 0.4 * ci;
  const cameraBreathY = Math.cos(frame * 0.018) * 0.3 * ci;

  // Badge: Slide dari kiri + scale elastic
  const badgeSpring = elasticSpring(frame, fps, 4, { damping: 12, stiffness: 140 });

  // Subtitle: Wipe reveal dari bawah
  const subtitleProgress = smoothCam(frame, [45, 80], [0, 1]);

  // Spec pills: Masing-masing dari arah berbeda (kiri, bawah, kanan)
  const specDirections: Array<{ tx: number; ty: number }> = [
    { tx: -50, ty: 0 },  // dari kiri
    { tx: 0, ty: 40 },   // dari bawah
    { tx: 50, ty: 0 },   // dari kanan
  ];

  // Card tablet: 3D unfold dari rotateY + scale-up
  const cardEntrance = elasticSpring(frame, fps, 35, { damping: 12, stiffness: 90 });
  const cardRotateY = (1 - cardEntrance) * 25;
  const cardRotateX = (1 - cardEntrance) * -8;
  const cardScale = 0.82 + cardEntrance * 0.18;
  // Card items staggered cascade
  const cardItemDelays = [55, 70, 85, 100, 115];

  // === EXIT: Holographic warp-up (rotateX forward-tilt + scale-up + fade) ===
  const exitP = smoothCam(frame, [235, 270], [0, 1]);
  const exitTiltX = exitP * 12;
  const exitZoom = 1 + exitP * 0.08;
  const exitOpacity = 1 - exitP;

  return (
    <CameraRig
      zoom={cameraZoom * exitZoom}
      panX={cameraPanX}
      panY={cameraPanY}
      rotateX={cameraBreathX + exitTiltX}
      rotateY={cameraBreathY}
    >
      <div
        style={{
          opacity: exitOpacity,
          display: "flex", flexDirection: "row", alignItems: "center",
          justifyContent: "space-between", width: "86%", maxWidth: 1650, gap: 70,
        }}
      >
        {/* KOLOM KIRI: Text & Badge */}
        <div style={{ flex: 1.15, display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Badge: slide-right + elastic scale */}
          <div
            style={{
              position: "relative", alignSelf: "flex-start",
              padding: "7px 20px", borderRadius: 6,
              backgroundColor: "rgba(0, 229, 135, 0.10)",
              border: `1px solid ${props.primaryColor}55`,
              opacity: badgeSpring,
              transform: `translate3d(${(1 - badgeSpring) * -80}px, 0, 0) scale(${0.85 + badgeSpring * 0.15})`,
            }}
          >
            <HudCornerBrackets color={props.primaryColor} size={6} offset={-3} />
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 7, height: 7, borderRadius: "50%",
                backgroundColor: props.primaryColor,
                boxShadow: `0 0 10px ${props.primaryColor}`,
              }} />
              <span style={{
                color: props.primaryColor, fontSize: 14, fontWeight: 700,
                letterSpacing: 2.5, textTransform: "uppercase", fontFamily: "monospace",
              }}>
                MODUL POS RETAIL & SHOWROOM PREMIER
              </span>
            </div>
          </div>

          {/* Heading: TypeThatMoves multi-direction per baris */}
          <h1 style={{ margin: 0, padding: 0 }}>
            {/* Baris 1: Muncul dari bawah */}
            <div>
              {["Bukan", "Sekadar", "Kasir", "Biasa."].map((word, i) => (
                <KineticWord key={i} text={word} index={i} frame={frame} fps={fps}
                  color="#FFFFFF" intensity={props.kineticMotionIntensity} direction="up" />
              ))}
            </div>
            {/* Baris 2: Muncul dari kiri (berbeda arah = lebih dinamis) */}
            <div>
              {["Sistem", "POS", "Cerdas"].map((word, i) => (
                <KineticWord key={i} text={word} index={i + 4} frame={frame} fps={fps}
                  gradient={`linear-gradient(135deg, ${props.primaryColor} 0%, #38BDF8 100%)`}
                  intensity={props.kineticMotionIntensity} direction="left" />
              ))}
            </div>
            {/* Baris 3: Muncul dari kanan */}
            <div>
              {["Sales", "Lantai", "Toko."].map((word, i) => (
                <KineticWord key={i} text={word} index={i + 7} frame={frame} fps={fps}
                  color="#F1F5F9" intensity={props.kineticMotionIntensity} direction="right" />
              ))}
            </div>
          </h1>

          {/* Subtitle: Smooth wipe reveal */}
          <p style={{
            fontSize: 21, color: "#94A3B8", lineHeight: 1.6, margin: "6px 0 0 0", maxWidth: 680,
            fontFamily: "system-ui, -apple-system, sans-serif",
            opacity: subtitleProgress,
            transform: `translate3d(0, ${(1 - subtitleProgress) * 25}px, 0)`,
            clipPath: `inset(0 ${(1 - subtitleProgress) * 100}% 0 0)`,
          }}>
            Satu-satunya sistem yang menghubungkan pendampingan sales langsung ke meja
            kasir dalam 1 detik. Tanpa antrean, tanpa salah input barang, dan siap untuk
            omzet ritel bernilai tinggi.
          </p>

          {/* Spec Pills: Masing-masing dari arah berbeda */}
          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            {[
              { code: "SPEC-01", label: "Realtime Multi-Role", val: "Sales & Kasir" },
              { code: "SPEC-02", label: "Hardware Agnostic", val: "iPad / Android / PC" },
              { code: "SPEC-03", label: "Multi-Store Sync", val: "Cabang & Gudang" },
            ].map((spec, i) => {
              const spr = elasticSpring(frame, fps, 55 + i * 10, { damping: 12, stiffness: 120 });
              const dir = specDirections[i];
              return (
                <div key={i} style={{
                  position: "relative", padding: "10px 16px", borderRadius: 8,
                  backgroundColor: props.bgElevated, border: `1px solid ${props.cardBorderColor}`,
                  opacity: spr,
                  transform: `translate3d(${(1 - spr) * dir.tx}px, ${(1 - spr) * dir.ty}px, 0)`,
                }}>
                  <HudCornerBrackets color={props.primaryColor} size={5} offset={-2} opacity={0.5} />
                  <div style={{ color: `${props.primaryColor}AA`, fontSize: 10, fontFamily: "monospace" }}>
                    {spec.code}
                  </div>
                  <div style={{ color: "#FFFFFF", fontSize: 14, fontWeight: 700, marginTop: 2 }}>{spec.val}</div>
                  <div style={{ color: "#64748B", fontSize: 11 }}>{spec.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* KOLOM KANAN: Tablet Card Holographic 3D Unfold */}
        <div style={{
          flex: 0.95, position: "relative", display: "flex", justifyContent: "center",
          transform: `scale(${cardScale}) rotateY(${cardRotateY}deg) rotateX(${cardRotateX}deg)`,
          opacity: cardEntrance,
        }}>
          {/* Holographic Glow */}
          <div style={{
            position: "absolute", inset: -15, borderRadius: 34,
            background: `radial-gradient(circle, ${props.primaryColor}33 0%, rgba(0,0,0,0) 70%)`,
            filter: "blur(20px)", pointerEvents: "none",
          }} />

          <div style={{
            position: "relative", width: 450, borderRadius: 24,
            backgroundColor: props.bgElevated, border: `1.5px solid ${props.primaryColor}55`,
            padding: 26, boxShadow: `0 30px 70px rgba(0,0,0,0.8), 0 0 30px ${props.primaryColor}22`,
            overflow: "hidden",
          }}>
            {props.enableHolographicScan && <HolographicScanBeam frame={frame} color={props.primaryColor} />}
            <HudCornerBrackets color={props.primaryColor} size={14} offset={-1} />

            {/* Header: Staggered scale-in */}
            {(() => {
              const hSpr = elasticSpring(frame, fps, cardItemDelays[0], { damping: 14 });
              return (
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  paddingBottom: 14, borderBottom: "1px solid rgba(255,255,255,0.08)",
                  opacity: hSpr, transform: `scale(${0.9 + hSpr * 0.1})`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, backgroundColor: `${props.primaryColor}22`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: props.primaryColor, fontWeight: 800, fontSize: 16,
                    }}>✦</div>
                    <div>
                      <div style={{ color: "#FFFFFF", fontWeight: 700, fontSize: 15 }}>Sales iPad Terminal</div>
                      <div style={{ color: props.primaryColor, fontSize: 11, fontFamily: "monospace" }}>ID: SLS-FLR-08 • SYNCED</div>
                    </div>
                  </div>
                  <div style={{
                    padding: "4px 12px", borderRadius: 6, backgroundColor: `${props.accentGold}22`,
                    color: props.accentGold, fontSize: 11, fontWeight: 800,
                    border: `1px solid ${props.accentGold}66`, fontFamily: "monospace",
                  }}>VIP ORDER</div>
                </div>
              );
            })()}

            {/* Customer: Slide dari kanan */}
            {(() => {
              const cSpr = elasticSpring(frame, fps, cardItemDelays[1], { damping: 13 });
              return (
                <div style={{
                  marginTop: 14, padding: "10px 14px", borderRadius: 12,
                  backgroundColor: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  opacity: cSpr, transform: `translate3d(${(1 - cSpr) * 60}px, 0, 0)`,
                }}>
                  <div>
                    <div style={{ color: "#64748B", fontSize: 10, textTransform: "uppercase" }}>Customer</div>
                    <div style={{ color: "#FFFFFF", fontWeight: 600, fontSize: 14, marginTop: 2 }}>Ranjar Granowo</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: "#64748B", fontSize: 10, textTransform: "uppercase" }}>Phone / WA</div>
                    <div style={{ color: props.primaryColor, fontWeight: 600, fontSize: 13, marginTop: 2 }}>+62 857-0633-6657</div>
                  </div>
                </div>
              );
            })()}

            {/* Barang: Cascade slide-up staggered */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
              {[
                { name: "Meja Belajar Lipat Hitam", code: "SKU-MB01", qty: 2, price: 200000 },
                { name: "Kursi Ergonomis Putih", code: "SKU-KE09", qty: 1, price: 300000 },
              ].map((item, idx) => {
                const iSpr = elasticSpring(frame, fps, cardItemDelays[2] + idx * 10, { damping: 13 });
                return (
                  <div key={idx} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 14px", borderRadius: 12, backgroundColor: "rgba(0,0,0,0.35)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    opacity: iSpr,
                    transform: `translate3d(0, ${(1 - iSpr) * 30}px, 0) scale(${0.95 + iSpr * 0.05})`,
                  }}>
                    <div>
                      <div style={{ color: "#F1F5F9", fontSize: 13, fontWeight: 600 }}>{item.name}</div>
                      <div style={{ color: "#64748B", fontSize: 10, fontFamily: "monospace" }}>{item.code} • {item.qty} Unit</div>
                    </div>
                    <div style={{ color: props.primaryColor, fontWeight: 800, fontSize: 14 }}>
                      {props.currencySymbol} {item.price.toLocaleString("id-ID")}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total & Button: Scale-up dari tengah */}
            {(() => {
              const tSpr = elasticSpring(frame, fps, cardItemDelays[4], { damping: 12 });
              return (
                <div style={{
                  marginTop: 16, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.08)",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  opacity: tSpr, transform: `scale(${0.9 + tSpr * 0.1})`,
                }}>
                  <div>
                    <div style={{ color: "#64748B", fontSize: 11 }}>Total Pesanan (3 Unit)</div>
                    <div style={{ color: "#FFFFFF", fontSize: 24, fontWeight: 900 }}>{props.currencySymbol} 500.000</div>
                  </div>
                  <div style={{
                    padding: "11px 22px", borderRadius: 10,
                    background: `linear-gradient(135deg, ${props.primaryColor} 0%, #10B981 100%)`,
                    color: "#050A0A", fontWeight: 900, fontSize: 14,
                    boxShadow: `0 8px 24px ${props.primaryColor}55`,
                    display: "flex", alignItems: "center", gap: 8,
                  }}>
                    <span>Kirim Kasir</span><span>→</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 2: FUNGSI UTAMA & ALUR (BLUEPRINT SCHEMATIC)
// 270 - 570 frame (5 detik)
// Kamera: Pan horizontal mengikuti card 1→2→3 saat masing-masing muncul
// Entrance: Card masuk dari 3 arah berbeda (kiri, bawah-scale, kanan)
// Exit: Blueprint grid dissolve + perspective fold (UNIK Scene 2)
// ============================================================================
export const Scene2Workflow: React.FC<PosVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ci = props.cameraMotionIntensity;

  // === KAMERA REAKTIF: Pan mengikuti card aktif ===
  // Saat card 1 muncul (frame ~15-40): kamera di kiri
  // Saat card 2 muncul (frame ~30-60): kamera ke tengah
  // Saat card 3 muncul (frame ~50-80): kamera geser ke kanan
  // Lalu stabilize + subtle zoom mundur
  const cameraPanX = interpolate(
    frame, [0, 30, 70, 120, 200, 270],
    [50 * ci, 30 * ci, 0, -20 * ci, -30 * ci, -35 * ci],
    { extrapolateRight: "clamp" },
  );
  const cameraZoom = interpolate(
    frame, [0, 40, 100, 200, 270],
    [0.92, 1.04, 1.02, 1.0, 0.98].map((v) => 1 + (v - 1) * ci),
    { extrapolateRight: "clamp" },
  );
  const cameraPanY = interpolate(
    frame, [0, 50, 150, 270],
    [-20 * ci, -5 * ci, 5 * ci, 10 * ci],
    { extrapolateRight: "clamp" },
  );
  // Kamera micro-breathing
  const breathX = Math.sin(frame * 0.02) * 0.35 * ci;

  // Garis koneksi antar card: menggambar bersamaan dengan card
  const lineProgress = smoothCam(frame, [20, 130], [0, 100]);

  // Title entrance: Scale + fade dari atas
  const titleSpr = elasticSpring(frame, fps, 3, { damping: 14, stiffness: 110 });

  // === EXIT: Perspective fold (rotateX + rotateY + zoom) — UNIK Scene 2 ===
  const exitP = smoothCam(frame, [270, 300], [0, 1]);
  const exitFoldX = exitP * 15;
  const exitFoldY = exitP * -8;
  const exitOpacity = 1 - exitP;

  // Card entrance configs — masing-masing arah BERBEDA
  const cardConfigs = [
    { delay: 15, tx: -70, ty: 0, rotate: -5, stiffness: 100 },   // dari kiri + rotate
    { delay: 32, tx: 0, ty: 55, rotate: 0, stiffness: 90 },      // dari bawah
    { delay: 48, tx: 70, ty: 0, rotate: 5, stiffness: 100 },     // dari kanan + rotate
  ];

  const stepData = [
    {
      step: "01", title: "Asistensi Mobile Sales", sub: "Pilih Barang Sambil Keliling",
      desc: "Sales mendampingi customer melihat display furniture, cek stok cabang via iPad secara realtime.",
      badge: "TABLET CATALOG", highlight: "Stok Toko: 12 Unit",
      accent: props.primaryColor, flex: 1,
    },
    {
      step: "02", title: "Instant Handoff", sub: "Kunci Stok & Teruskan Order",
      desc: "Order terkirim dengan ID Unik. Stok otomatis di-hold dan kasir langsung menerima rincian tanpa input manual.",
      badge: "HOLD STOCK ACTIVE", highlight: "Sync Speed: 0.05 Detik",
      accent: props.accentGold, flex: 1.15,
    },
    {
      step: "03", title: "Eksekusi Kasir Cepat", sub: "Bayar & Cetak Tanpa Antre",
      desc: "Kasir cukup cari nama pelanggan / scan QR order. Kembalian dihitung otomatis dan status lunas tersinkron.",
      badge: "1-CLICK PAYMENT", highlight: "Zero Re-entry Error",
      accent: "#38BDF8", flex: 1,
    },
  ];

  return (
    <CameraRig
      zoom={cameraZoom}
      panX={cameraPanX}
      panY={cameraPanY}
      rotateX={breathX + exitFoldX}
      rotateY={exitFoldY}
    >
      <div style={{
        opacity: exitOpacity,
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "90%", maxWidth: 1680, gap: 36,
      }}>
        {/* Title: Drop-in dari atas */}
        <div style={{
          textAlign: "center", maxWidth: 900,
          opacity: titleSpr, transform: `translate3d(0, ${(1 - titleSpr) * -40}px, 0) scale(${0.92 + titleSpr * 0.08})`,
        }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "4px 14px", borderRadius: 4, backgroundColor: `${props.primaryColor}15`,
            border: `1px solid ${props.primaryColor}44`, color: props.primaryColor,
            fontFamily: "monospace", fontSize: 12, letterSpacing: 2,
          }}>
            [SCHEMA::FLOW_DIAGRAM_02] ASISTENSI SALES & CASHIER HANDOFF
          </div>
          <h2 style={{
            fontSize: 48, fontWeight: 800, color: "#FFFFFF", margin: "12px 0 0 0",
            letterSpacing: -1, fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
          }}>
            Alur Terintegrasi: Lantai Toko ke Meja Kasir Tanpa Hambatan
          </h2>
        </div>

        {/* Cards */}
        <div style={{
          position: "relative", display: "flex", alignItems: "stretch",
          justifyContent: "center", width: "100%", gap: 30,
        }}>
          {/* Connection line */}
          <div style={{
            position: "absolute", top: "50%", left: "14%", right: "14%",
            height: 2, backgroundColor: "rgba(255,255,255,0.08)", zIndex: 0,
          }}>
            <div style={{
              width: `${lineProgress}%`, height: "100%",
              background: `linear-gradient(90deg, ${props.primaryColor}, #38BDF8)`,
              boxShadow: `0 0 14px ${props.primaryColor}`,
            }} />
          </div>

          {stepData.map((item, i) => {
            const cfg = cardConfigs[i];
            const spr = elasticSpring(frame, fps, cfg.delay, { damping: 12, stiffness: cfg.stiffness });

            return (
              <div key={i} style={{
                flex: item.flex, position: "relative", borderRadius: 22,
                backgroundColor: props.bgElevated, border: `1.5px solid ${item.accent}55`,
                padding: 30, zIndex: 1,
                opacity: spr,
                transform: `translate3d(${(1 - spr) * cfg.tx}px, ${(1 - spr) * cfg.ty}px, 0) rotate(${(1 - spr) * cfg.rotate}deg) scale(${0.92 + spr * 0.08})`,
                display: "flex", flexDirection: "column", justifyContent: "space-between",
                boxShadow: `0 20px 45px rgba(0,0,0,0.6), 0 0 25px ${item.accent}15`,
              }}>
                <HudCornerBrackets color={item.accent} size={10} offset={-2} />

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 32, fontWeight: 900, color: item.accent, fontFamily: "monospace" }}>
                      {item.step}.
                    </span>
                    <span style={{
                      padding: "4px 10px", borderRadius: 6, backgroundColor: `${item.accent}20`,
                      color: item.accent, fontSize: 11, fontWeight: 800, fontFamily: "monospace",
                    }}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 style={{ color: "#FFF", fontSize: 24, fontWeight: 800, margin: "0 0 8px 0" }}>{item.title}</h3>
                  <div style={{ color: item.accent, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>{item.sub}</div>
                  <p style={{ color: "#94A3B8", fontSize: 15, lineHeight: 1.5, margin: 0 }}>{item.desc}</p>
                </div>

                <div style={{
                  marginTop: 24, padding: "12px 16px", borderRadius: 12,
                  backgroundColor: "rgba(0,0,0,0.4)", border: `1px solid ${item.accent}33`,
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                }}>
                  <span style={{ color: "#64748B", fontSize: 12, fontFamily: "monospace" }}>STATUS</span>
                  <span style={{ color: "#FFFFFF", fontSize: 13, fontWeight: 700 }}>{item.highlight}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 3: FITUR UNGGULAN (HOLOGRAPHIC HUD + KINETIC COUNTERS)
// 570 - 900 frame (5.5 detik)
// Kamera: Spiral zoom-in halus mengikuti grid 2x2, berputar di 4 kuadran
// Entrance: 4 card dari 4 sudut layar (tl, tr, bl, br)
// Exit: Holographic digital-glitch shatter (zoom-burst + rotateY spin) UNIK Scene 3
// ============================================================================
export const Scene3Features: React.FC<PosVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ci = props.cameraMotionIntensity;

  // === KAMERA: Spiral mengikuti grid ===
  // Focus kiri-atas -> kanan-atas -> kiri-bawah -> kanan-bawah
  const cameraPanX = interpolate(
    frame, [0, 60, 120, 200, 300],
    [-25 * ci, 20 * ci, -15 * ci, 10 * ci, 0],
    { extrapolateRight: "clamp" },
  );
  const cameraPanY = interpolate(
    frame, [0, 60, 120, 200, 300],
    [-15 * ci, -10 * ci, 15 * ci, 10 * ci, 5 * ci],
    { extrapolateRight: "clamp" },
  );
  const cameraZoom = interpolate(
    frame, [0, 80, 200, 300],
    [0.90, 1.04, 1.02, 1.0].map((v) => 1 + (v - 1) * ci),
    { extrapolateRight: "clamp" },
  );
  const breathY = Math.sin(frame * 0.022) * 0.3 * ci;

  // Title entrance: Slide dari kiri
  const titleSpr = elasticSpring(frame, fps, 2, { damping: 13, stiffness: 120 });

  const features = [
    { title: "Pencarian Kilat SKU & Barcode", code: "FR-01",
      desc: "Respons instan < 0.05 detik bahkan pada katalog berisi puluhan ribu varian furniture dan produk.",
      icon: "⚡", metric: "< 0.05s", tag: "Ultra-Fast Engine" },
    { title: "Anti-Double Payment Lock", code: "FR-12",
      desc: "Proteksi ganda tingkat server. Pesanan lunas terkunci permanen, tidak dapat ditagihkan dua kali.",
      icon: "🛡️", metric: "100% Secure", tag: "Zero Glitch" },
    { title: "Realtime Hold Stock Automation", code: "FR-10",
      desc: "Stok otomatis dikunci saat pesanan dibuat oleh sales, mencegah bentrok pesanan antar cabang.",
      icon: "📦", metric: "Multi-Store Lock", tag: "Stok Aman" },
    { title: "Kalkulasi Kembalian & Nota Digital", code: "FR-08/11",
      desc: "Menghitung kembalian akurat tanpa salah hitung kasir, lengkap kirim struk instan ke WhatsApp pelanggan.",
      icon: "🧾", metric: "Auto Calculate", tag: "Smart Receipt" },
  ];

  // Card masuk dari 4 sudut berbeda (bukan semua dari bawah!)
  const cardEntrances = [
    { delay: 12, tx: -60, ty: -40, rotate: -4 },  // kiri-atas
    { delay: 24, tx: 60, ty: -40, rotate: 4 },    // kanan-atas
    { delay: 38, tx: -60, ty: 40, rotate: 4 },    // kiri-bawah
    { delay: 50, tx: 60, ty: 40, rotate: -4 },    // kanan-bawah
  ];

  // === EXIT: Holographic glitch burst (zoom + rotateY + opacity) ===
  const exitP = smoothCam(frame, [300, 330], [0, 1]);
  const exitZoom = 1 + exitP * 0.15;
  const exitRotateY = exitP * 18;
  const exitOpacity = 1 - exitP;

  return (
    <CameraRig
      zoom={cameraZoom * exitZoom}
      panX={cameraPanX}
      panY={cameraPanY}
      rotateX={breathY}
      rotateY={exitRotateY}
    >
      <div style={{
        opacity: exitOpacity,
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "86%", maxWidth: 1600, gap: 36,
      }}>
        {/* Title: Slide dari kiri */}
        <div style={{
          textAlign: "center", maxWidth: 880,
          opacity: titleSpr, transform: `translate3d(${(1 - titleSpr) * -80}px, 0, 0)`,
        }}>
          <div style={{
            color: props.primaryColor, fontWeight: 700, fontSize: 14,
            letterSpacing: 2.5, textTransform: "uppercase", fontFamily: "monospace",
          }}>
            [CORE_CAPABILITIES] FITUR UNGGULAN KELAS ENTERPRISE
          </div>
          <h2 style={{
            fontSize: 48, fontWeight: 800, color: "#FFFFFF", margin: "10px 0 0 0",
            letterSpacing: -1, fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
          }}>
            Inovasi Khusus untuk Toko yang Mengutamakan Kecepatan & Keamanan
          </h2>
        </div>

        {/* 4 Cards 2x2 Grid — masing-masing dari sudut berbeda */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 26, width: "100%" }}>
          {features.map((feat, i) => {
            const ent = cardEntrances[i];
            const spr = elasticSpring(frame, fps, ent.delay, { damping: 12, stiffness: 110 });

            return (
              <div key={i} style={{
                position: "relative",
                opacity: spr,
                transform: `translate3d(${(1 - spr) * ent.tx}px, ${(1 - spr) * ent.ty}px, 0) rotate(${(1 - spr) * ent.rotate}deg) scale(${0.90 + spr * 0.10})`,
                backgroundColor: props.bgElevated,
                border: `1.5px solid ${props.cardBorderColor}`, borderRadius: 20,
                padding: "26px 30px", display: "flex", flexDirection: "column",
                justifyContent: "space-between", boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
                overflow: "hidden",
              }}>
                {props.enableHolographicScan && (
                  <HolographicScanBeam frame={frame + i * 30} color={props.primaryColor} speed={0.8} />
                )}
                <HudCornerBrackets color={props.primaryColor} size={10} offset={-2} />

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 28 }}>{feat.icon}</span>
                      <span style={{
                        color: props.primaryColor, fontSize: 12, fontWeight: 800,
                        backgroundColor: `${props.primaryColor}18`, padding: "4px 10px",
                        borderRadius: 6, fontFamily: "monospace",
                      }}>{feat.code}</span>
                    </div>
                    <span style={{
                      color: props.accentGold, fontSize: 12, fontWeight: 700,
                      backgroundColor: `${props.accentGold}18`, padding: "4px 10px",
                      borderRadius: 6, fontFamily: "monospace",
                    }}>{feat.tag}</span>
                  </div>
                  <h4 style={{ color: "#FFF", fontSize: 22, fontWeight: 700, margin: "0 0 8px 0" }}>{feat.title}</h4>
                  <p style={{ color: "#94A3B8", fontSize: 15, lineHeight: 1.5, margin: 0 }}>{feat.desc}</p>
                </div>

                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  marginTop: 18, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)",
                }}>
                  <span style={{ color: "#64748B", fontSize: 13 }}>Keunggulan Lapangan</span>
                  <span style={{ color: props.primaryColor, fontWeight: 800, fontSize: 15 }}>{feat.metric} ✓</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 4: PERBANDINGAN MASALAH VS SOLUSI
// 900 - 1170 frame (4.5 detik)
// Kamera: Start fokus di kiri (masalah) lalu pan ke kanan (solusi) — storytelling
// Entrance: Kiri=slide+rotate dari kiri, Kanan=scale+rotate 3D dari kanan
// Exit: Split-wipe (card kiri geser kiri, kanan geser kanan) UNIK Scene 4
// ============================================================================
export const Scene4Comparison: React.FC<PosVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ci = props.cameraMotionIntensity;

  // === KAMERA: Fokus di masalah dulu, lalu geser ke solusi ===
  // 0-60: Zoom ke kiri (masalah)
  // 60-150: Pan pelan ke kanan (solusi masuk)
  // 150-240: Stabilize di center
  const cameraPanX = interpolate(
    frame, [0, 30, 80, 160, 240],
    [-50 * ci, -35 * ci, 0, 25 * ci, 15 * ci],
    { extrapolateRight: "clamp" },
  );
  const cameraZoom = interpolate(
    frame, [0, 40, 100, 240],
    [0.94, 1.04, 1.01, 1.0].map((v) => 1 + (v - 1) * ci),
    { extrapolateRight: "clamp" },
  );
  const breathX = Math.sin(frame * 0.022) * 0.25 * ci;

  // Title: Drop dari atas + scale elastic
  const titleSpr = elasticSpring(frame, fps, 3, { damping: 13, stiffness: 130 });

  // Card Kiri (Masalah): Slide+rotate dari kiri
  const cardOldSpr = elasticSpring(frame, fps, 8, { damping: 13, stiffness: 100 });
  // Card Kanan (Solusi): Scale-up + rotate 3D dari kanan (delay lebih lama = kamera sudah pindah)
  const cardNewSpr = elasticSpring(frame, fps, 28, { damping: 12, stiffness: 90 });

  // Staggered items di dalam card
  const oldItemSprings = [0, 1, 2, 3].map((i) =>
    elasticSpring(frame, fps, 20 + i * 8, { damping: 14, stiffness: 120 }),
  );
  const newItemSprings = [0, 1, 2, 3].map((i) =>
    elasticSpring(frame, fps, 40 + i * 8, { damping: 14, stiffness: 120 }),
  );

  // === EXIT: Split-wipe (kiri geser kiri, kanan geser kanan, fade out) ===
  const exitP = smoothCam(frame, [240, 270], [0, 1]);
  const exitOpacity = 1 - exitP;
  const exitSplitLeft = -exitP * 120;
  const exitSplitRight = exitP * 120;

  return (
    <CameraRig zoom={cameraZoom} panX={cameraPanX} rotateX={breathX}>
      <div style={{
        opacity: exitOpacity,
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "86%", maxWidth: 1600, gap: 36,
      }}>
        {/* Title: Drop dari atas */}
        <div style={{
          textAlign: "center", maxWidth: 840,
          opacity: titleSpr, transform: `translate3d(0, ${(1 - titleSpr) * -50}px, 0) scale(${0.9 + titleSpr * 0.1})`,
        }}>
          <div style={{
            color: props.primaryColor, fontWeight: 700, fontSize: 14,
            letterSpacing: 2.5, textTransform: "uppercase", fontFamily: "monospace",
          }}>
            [BENCHMARK] PERBANDINGAN OPERASIONAL TOKO
          </div>
          <h2 style={{
            fontSize: 48, fontWeight: 800, color: "#FFFFFF", margin: "10px 0 0 0",
            letterSpacing: -1, fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
          }}>
            Mengapa Retail Menengah ke Atas Harus Beralih?
          </h2>
        </div>

        {/* Comparison Cards */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", gap: 36 }}>
          {/* KIRI: Masalah (slide dari kiri + rotate) */}
          <div style={{
            flex: 1, maxWidth: 580, borderRadius: 24,
            backgroundColor: "rgba(244,63,94,0.05)", border: `1.5px solid ${props.accentRed}44`,
            padding: 34, position: "relative",
            opacity: cardOldSpr,
            transform: `translate3d(${(1 - cardOldSpr) * -90 + exitSplitLeft}px, 0, 0) rotate(${(1 - cardOldSpr) * -4}deg)`,
            boxShadow: "0 20px 45px rgba(0,0,0,0.6)",
          }}>
            <HudCornerBrackets color={props.accentRed} size={10} offset={-2} />
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px",
              borderRadius: 6, backgroundColor: `${props.accentRed}22`,
              color: props.accentRed, fontWeight: 800, fontSize: 13, fontFamily: "monospace", marginBottom: 20,
            }}>
              <span>✕</span> CARA LAMA & POS KONVENSIONAL
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { title: "Kasir Input Ulang Manual", desc: "Customer menunggu lama hanya untuk kasir mencari ulang kode barang." },
                { title: "Rawan Salah Harga & Tipe", desc: "Salah ketik varian furniture serupa berakibat selisih stok besar di pembukuan." },
                { title: "Stok Belum Terkunci", desc: "Sales sudah deal dengan pelanggan, tapi barang ternyata sudah dijual kasir lain." },
                { title: "Pengalaman VIP Berkurang", desc: "Konsumen kelas atas enggan bertransaksi di toko yang pelayanannya lambat." },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "flex-start", gap: 12,
                  opacity: oldItemSprings[i],
                  transform: `translate3d(${(1 - oldItemSprings[i]) * -30}px, 0, 0)`,
                }}>
                  <div style={{ color: props.accentRed, fontSize: 18, fontWeight: 900 }}>—</div>
                  <div>
                    <div style={{ color: "#FDA4AF", fontSize: 16, fontWeight: 700 }}>{item.title}</div>
                    <div style={{ color: "#94A3B8", fontSize: 13, marginTop: 2 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* KANAN: Solusi (scale-up 3D + rotate dari kanan) */}
          <div style={{
            flex: 1, maxWidth: 580, borderRadius: 24,
            backgroundColor: props.bgElevated, border: `2px solid ${props.primaryColor}`,
            padding: 34, position: "relative",
            opacity: cardNewSpr,
            transform: `translate3d(${(1 - cardNewSpr) * 90 + exitSplitRight}px, 0, 0) rotateY(${(1 - cardNewSpr) * -15}deg) scale(${0.88 + cardNewSpr * 0.12})`,
            boxShadow: `0 25px 60px rgba(0,0,0,0.7), 0 0 35px ${props.primaryColor}25`,
          }}>
            {props.enableHolographicScan && <HolographicScanBeam frame={frame} color={props.primaryColor} />}
            <HudCornerBrackets color={props.primaryColor} size={14} offset={-2} />
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 14px",
              borderRadius: 6, backgroundColor: `${props.primaryColor}22`,
              color: props.primaryColor, fontWeight: 800, fontSize: 13, fontFamily: "monospace", marginBottom: 20,
            }}>
              <span>✓</span> SOLUSI POS PRO LUXE TERINTEGRASI
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { title: "Handoff Instan 0-Detik", desc: "Kasir cukup panggil nama pelanggan, seluruh keranjang belanja langsung tampil." },
                { title: "Nol Input Ulang di Kasir", desc: "Data dibuat sekali oleh sales di lantai, kasir hanya tinggal konfirmasi bayar." },
                { title: "Stok Terkunci Otomatis (Hold)", desc: "Aman dari pesanan ganda dan perselisihan stok antar sales maupun cabang." },
                { title: "Layanan Eksklusif Cepat", desc: "Pelanggan merasa dilayani layaknya VIP tanpa perlu berdiri lama di kasir." },
              ].map((item, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "flex-start", gap: 12,
                  opacity: newItemSprings[i],
                  transform: `translate3d(${(1 - newItemSprings[i]) * 40}px, 0, 0)`,
                }}>
                  <div style={{ color: props.primaryColor, fontSize: 18, fontWeight: 900 }}>✓</div>
                  <div>
                    <div style={{ color: "#FFFFFF", fontSize: 16, fontWeight: 700 }}>{item.title}</div>
                    <div style={{ color: "#94A3B8", fontSize: 13, marginTop: 2 }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ============================================================================
// SCENE 5: HASIL POSITIF & CTA (ART DECO LUXURY + KINETIC METRICS)
// 1170 - 1440 frame (4.5 detik)
// Kamera: Dramatic zoom-in ke CTA, naik perlahan — climax feeling
// Entrance: Metrics scale-up dari center elastic, CTA bounce-in dari bawah
// Exit: (terakhir, no exit needed)
// ============================================================================
export const Scene5Results: React.FC<PosVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ci = props.cameraMotionIntensity;

  // === KAMERA: Climax zoom-in menuju CTA ===
  // 0-60: Zoom dari jauh (grand reveal)
  // 60-160: Pan ke atas saat metric muncul
  // 160-270: Zoom perlahan ke CTA button
  const cameraZoom = interpolate(
    frame, [0, 60, 160, 270],
    [0.86, 1.02, 1.03, 1.06].map((v) => 1 + (v - 1) * ci),
    { extrapolateRight: "clamp" },
  );
  const cameraPanY = interpolate(
    frame, [0, 80, 180, 270],
    [20 * ci, 5 * ci, -10 * ci, -20 * ci],
    { extrapolateRight: "clamp" },
  );
  const breathY = Math.cos(frame * 0.02) * 0.3 * ci;

  // Title: Elastic scale dari center
  const titleSpr = elasticSpring(frame, fps, 2, { damping: 11, stiffness: 130 });

  // Metric cards: Masing-masing dari arah berbeda (kiri, bawah, kanan)
  const metricEntrances = [
    { delay: 14, tx: -70, ty: 0, rotate: -5 },
    { delay: 26, tx: 0, ty: 50, rotate: 0 },
    { delay: 38, tx: 70, ty: 0, rotate: 5 },
  ];

  // CTA: Bounce-in dari bawah dengan overshoot ekstra
  const ctaSpr = elasticSpring(frame, fps, 50, { damping: 9, stiffness: 120 });
  const ctaPulse = 1 + Math.sin(frame * 0.1) * 0.025;

  const metrics = [
    { value: "+300%", label: "Kecepatan Kasir", note: "Antrean terurai dalam detik" },
    { value: "0%", label: "Human Error Input", note: "Terhubung otomatis dari sales" },
    { value: "100%", label: "Akurasi Stok Cabang", note: "Sinkronisasi realtime terpercaya" },
  ];

  return (
    <CameraRig zoom={cameraZoom} panY={cameraPanY} rotateX={breathY}>
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        width: "86%", maxWidth: 1500, gap: 36, textAlign: "center",
      }}>
        {/* Title: Scale-in elastic dari center */}
        <div style={{
          opacity: titleSpr,
          transform: `scale(${0.7 + titleSpr * 0.3})`,
        }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "4px 16px", borderRadius: 4, backgroundColor: `${props.accentGold}18`,
            border: `1px solid ${props.accentGold}55`, color: props.accentGold,
            fontSize: 13, fontFamily: "monospace", letterSpacing: 2,
          }}>
            [IMPACT] HASIL NYATA OPERASIONAL TOKO ANDA
          </div>
          <h2 style={{
            fontSize: 52, fontWeight: 900, color: "#FFFFFF", margin: "12px 0 0 0",
            letterSpacing: -1.5, fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif",
          }}>
            Tingkatkan Omzet & Citra Mewah Toko Anda Hari Ini
          </h2>
          <p style={{
            color: "#94A3B8", fontSize: 21, margin: "12px auto 0 auto", maxWidth: 780,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}>
            Solusi tepat bagi pemilik toko furniture dan ritel eksklusif yang ingin
            menghadirkan sistem kasir berkelas internasional.
          </p>
        </div>

        {/* Metric Cards: Masuk dari 3 arah */}
        <div style={{ display: "flex", justifyContent: "center", gap: 28, width: "100%" }}>
          {metrics.map((m, i) => {
            const ent = metricEntrances[i];
            const spr = elasticSpring(frame, fps, ent.delay, { damping: 11, stiffness: 120 });

            return (
              <div key={i} style={{
                flex: 1, maxWidth: 380,
                opacity: spr,
                transform: `translate3d(${(1 - spr) * ent.tx}px, ${(1 - spr) * ent.ty}px, 0) rotate(${(1 - spr) * ent.rotate}deg) scale(${0.85 + spr * 0.15})`,
                backgroundColor: props.bgElevated,
                border: `1.5px solid ${props.cardBorderColor}`, borderRadius: 22,
                padding: "30px 24px", boxShadow: "0 20px 45px rgba(0,0,0,0.5)",
                position: "relative",
              }}>
                <HudCornerBrackets color={props.primaryColor} size={10} offset={-2} />
                <div style={{
                  fontSize: 58, fontWeight: 900,
                  background: `linear-gradient(135deg, ${props.primaryColor} 0%, #38BDF8 100%)`,
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  lineHeight: 1, fontFamily: "'Space Grotesk', system-ui, sans-serif",
                }}>{m.value}</div>
                <div style={{ color: "#FFFFFF", fontSize: 18, fontWeight: 700, marginTop: 12 }}>{m.label}</div>
                <div style={{ color: "#64748B", fontSize: 13, marginTop: 4 }}>{m.note}</div>
              </div>
            );
          })}
        </div>

        {/* CTA: Bounce-in elastic dari bawah */}
        <div style={{
          opacity: ctaSpr,
          transform: `translate3d(0, ${(1 - ctaSpr) * 80}px, 0) scale(${(0.8 + ctaSpr * 0.2) * ctaPulse})`,
          marginTop: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        }}>
          <div style={{
            padding: "18px 48px", borderRadius: 50,
            background: `linear-gradient(135deg, ${props.primaryColor} 0%, #10B981 100%)`,
            color: "#050A0A", fontWeight: 900, fontSize: 22, letterSpacing: 0.5,
            boxShadow: `0 14px 40px ${props.primaryColor}66`,
            display: "flex", alignItems: "center", gap: 14,
          }}>
            <span>Hubungi Kami & Jadwalkan Demo Toko Anda</span>
            <span style={{ fontSize: 24 }}>→</span>
          </div>
          <div style={{
            color: "#64748B", fontSize: 15, fontWeight: 500,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}>
            Konsultasikan Kebutuhan Sistem Showroom & Toko Anda • Demo Gratis Tersedia
          </div>
        </div>
      </div>
    </CameraRig>
  );
};

// ============================================================================
// KOMPOSISI UTAMA
// ============================================================================
export const POSPromoVideo: React.FC<PosVideoProps> = (props) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: props.bgDark }}>
      <InteractiveBackground
        frame={frame}
        primaryColor={props.primaryColor}
        gridOpacity={props.gridOpacity}
        bgDark={props.bgDark}
        particleCount={props.particleCount}
        enableBlueprintHud={props.enableBlueprintHud}
      />

      <Sequence from={0} durationInFrames={270}>
        <Scene1Intro {...props} />
      </Sequence>
      <Sequence from={270} durationInFrames={300}>
        <Scene2Workflow {...props} />
      </Sequence>
      <Sequence from={570} durationInFrames={330}>
        <Scene3Features {...props} />
      </Sequence>
      <Sequence from={900} durationInFrames={270}>
        <Scene4Comparison {...props} />
      </Sequence>
      <Sequence from={1170} durationInFrames={270}>
        <Scene5Results {...props} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Scene = POSPromoVideo;
export const jellySchema = posVideoSchema;
