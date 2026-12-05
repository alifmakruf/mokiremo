import {Easing, interpolate} from "remotion";
import {ezInOut, seg} from "./helpers";
import {TABLET_OUT, TAPS, WAYPOINTS} from "./timeline";

export type Cam = {
  x: number;
  y: number;
  zoom: number;
  rx: number;
  ry: number;
  rz: number;
};

const kf = (t: number, times: number[], vals: number[]) =>
  interpolate(t, times, vals, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.25, 1),
  });

/** Posisi jari (koordinat layar tablet 1366x896) pada waktu t. */
export const fingerPos = (t: number) => {
  const w = WAYPOINTS;
  if (t <= w[0].t) return {x: w[0].x, y: w[0].y};
  for (let i = 1; i < w.length; i++) {
    if (t <= w[i].t) {
      const a = w[i - 1];
      const b = w[i];
      const p = seg(t, a.t, b.t, Easing.bezier(0.4, 0, 0.2, 1));
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const arc = dist > 150 ? Math.sin(Math.PI * p) * Math.min(60, dist * 0.08) : 0;
      return {x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - arc};
    }
  }
  const l = w[w.length - 1];
  return {x: l.x, y: l.y};
};

/** 0..1 sesaat setelah sentuhan (untuk denyut kamera / glow). */
export const tapBoost = (t: number) => {
  let m = 0;
  for (const tp of TAPS) {
    m = Math.max(
      m,
      interpolate(t - tp.t, [0, 0.12, 0.5], [0, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    );
  }
  return m;
};

const lerp = (a: number, b: number, w: number) => a + (b - a) * w;

/**
 * Kamera virtual global.
 *  - Scene 1 : push-in + pan mengikuti nota -> teks -> grup naik
 *  - Scene 2 : kamera MENGIKUTI jari (delay 0.12 dtk -> "menyusul")
 *  - Scene 3 : pull-out lalu orbit tipis + push-in perlahan
 */
export const getCamera = (t: number): Cam => {
  const base: Cam = {
    zoom: kf(t, [0, 5, 9, 10, 32, 33, 40], [0.94, 1.03, 1.06, 1.0, 1.0, 0.97, 1.07]),
    x: kf(t, [0, 1.5, 3.5, 5.9, 9, 33, 40], [70, 30, -35, -5, 0, 0, 0]),
    y: kf(t, [0, 1, 5.9, 7.4, 9, 33, 40], [50, 10, 0, -40, -30, 30, -10]),
    rx: kf(t, [0, 9, 33, 40], [3, -1, 0, 2]),
    ry: kf(t, [0, 5, 9, 33, 40], [-3, 1, 0, -6, 5]),
    rz: 0,
  };

  const w = seg(t, 9.0, 10.6, ezInOut) * (1 - seg(t, TABLET_OUT, 33.0, ezInOut));
  if (w <= 0) return base;

  const f = fingerPos(t - 0.12);
  const s2: Cam = {
    zoom: 1.05 + 0.025 * Math.sin(t * 0.6) + 0.018 * tapBoost(t),
    x: -(f.x - 683) * 0.68 * 0.18,
    y: -(f.y - 448) * 0.68 * 0.18,
    rx: -1.5 + Math.sin(t * 0.4),
    ry: Math.sin(t * 0.5) * 2,
    rz: Math.sin(t * 0.3) * 0.4,
  };

  return {
    x: lerp(base.x, s2.x, w),
    y: lerp(base.y, s2.y, w),
    zoom: lerp(base.zoom, s2.zoom, w),
    rx: lerp(base.rx, s2.rx, w),
    ry: lerp(base.ry, s2.ry, w),
    rz: lerp(base.rz, s2.rz, w),
  };
};
