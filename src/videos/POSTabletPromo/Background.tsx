import React, {useMemo} from "react";
import {AbsoluteFill, interpolate, interpolateColors, random} from "remotion";
import {theme} from "./theme";
import {tapBoost, type Cam} from "./camera";

const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

const PARTICLES = 36; // aturan F5: maks ~60

/** interpolateColors() mengembalikan "rgba(r, g, b, 1)", jadi alpha harus diganti, bukan ditempel "2E". */
const withAlpha = (rgba: string, a: number) => rgba.replace(/rgba?\(([^)]+)\)/, (_m, inner: string) => {
  const [r, g, b] = inner.split(",").map((v) => v.trim());
  return `rgba(${r}, ${g}, ${b}, ${a})`;
});

/** Background 3 layer: gradient -> grid tipis -> partikel, + glow interaktif & grain. */
export const Background: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const boost = tapBoost(t);

  // Glow mengikuti elemen aktif; warna bergeser mengikuti topik scene (hue shift terbatas)
  const gx = interpolate(t, [0, 6, 9, 20, 28, 33, 40], [600, 900, 660, 980, 660, 960, 960], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const gy = interpolate(t, [0, 6, 9, 20, 28, 33, 40], [560, 500, 560, 540, 560, 380, 420], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const glow = interpolateColors(
    t,
    [0, 4.2, 5.2, 8.4, 9.6, 32, 34],
    ["#22B8D0", "#22B8D0", "#F0455A", "#F0455A", "#22B8D0", "#22B8D0", "#3DDC97"],
  );
  const baseTop = interpolateColors(
    t,
    [0, 8, 10, 32, 34],
    ["#15181F", "#15181F", "#0E1F2A", "#0E1F2A", "#0C2420"],
  );

  const particles = useMemo(
    () =>
      Array.from({length: PARTICLES}).map((_, i) => ({
        x: random(`px${i}`) * 1920,
        y: random(`py${i}`) * 1200,
        s: 2 + random(`ps${i}`) * 4,
        v: 6 + random(`pv${i}`) * 22,
        ph: random(`pp${i}`) * 6.28,
      })),
    [],
  );

  const px = cam.x * 0.3; // parallax latar 30% kecepatan konten (aturan E5)
  const py = cam.y * 0.3;

  return (
    <AbsoluteFill style={{backgroundColor: theme.c.bg, overflow: "hidden"}}>
      {/* L1: base gradient */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(1400px 900px at 28% 18%, ${baseTop} 0%, ${theme.c.bg} 62%)`,
        }}
      />
      {/* glow di belakang elemen aktif (falloff halus, tanpa filter blur) */}
      <div
        style={{
          position: "absolute",
          left: gx + px - 700,
          top: gy + py - 700,
          width: 1400,
          height: 1400,
          background: `radial-gradient(closest-side, ${withAlpha(glow, 0.18)} 0%, ${withAlpha(glow, 0.07)} 45%, rgba(7,13,18,0) 100%)`,
          transform: `scale(${1 + 0.05 * Math.sin(t * 0.9) + 0.07 * boost})`,
        }}
      />
      {/* L2: grid tipis (<=0.5px, opacity rendah) */}
      <svg
        width="1920"
        height="1080"
        style={{position: "absolute", inset: 0, opacity: 0.09}}
      >
        <defs>
          <pattern
            id="g"
            width="90"
            height="90"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${px - t * 5}, ${py - t * 3})`}
          >
            <path d="M 90 0 L 0 0 0 90" fill="none" stroke={theme.c.accent} strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#g)" />
      </svg>
      {/* L3: partikel (seed tetap) */}
      {particles.map((p, i) => {
        const y = (((p.y - t * p.v) % 1200) + 1200) % 1200 - 60;
        const op = 0.12 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.4 + p.ph)) + 0.12 * boost;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x + px * 0.6,
              top: y + py * 0.6,
              width: p.s,
              height: p.s,
              borderRadius: "50%",
              backgroundColor: theme.c.accent,
              opacity: op,
              boxShadow: `0 0 ${p.s * 2}px ${theme.c.accent}`,
            }}
          />
        );
      })}
      {/* vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(closest-side at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      {/* grain 3% (aturan B5) */}
      <AbsoluteFill
        style={{
          backgroundImage: NOISE,
          backgroundSize: "256px 256px",
          opacity: 0.03, // tanpa mix-blend-mode (blend mode memaksa readback & rawan frame hitam)
        }}
      />
    </AbsoluteFill>
  );
};
