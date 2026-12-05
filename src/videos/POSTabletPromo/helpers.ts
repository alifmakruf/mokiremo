import {Easing, interpolate, spring} from "remotion";

export type SpringCfg = {damping: number; stiffness: number; mass: number};

export const ez = Easing.bezier(0.22, 1, 0.36, 1);
export const ezInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Progress 0..1 antara dua waktu (detik) dengan easing. */
export const seg = (
  t: number,
  a: number,
  b: number,
  easing: (n: number) => number = ez,
) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Spring berbasis detik (bukan frame) -> tidak ada angka frame hardcode. */
export const sprT = (t: number, fps: number, delay: number, config: SpringCfg) =>
  spring({frame: (t - delay) * fps, fps, config});

/** Puncak 0->1->0 di sekitar waktu `at`. */
export const pulse = (t: number, at: number, width = 0.5) =>
  interpolate(t, [at - width, at, at + width], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

export const rp = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const rupiah = (n: number) => `Rp${rp(n)}`;

/** Efek mengetik berbasis waktu. */
export const typed = (s: string, t: number, start: number, cps: number) =>
  s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - start) * cps))));
