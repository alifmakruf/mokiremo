import React from "react";
import {interpolate} from "remotion";
import {sprT} from "./helpers";
import {theme} from "./theme";
import {displayFont} from "./fonts";
import type {SpringCfg} from "./helpers";

/** Kata dengan reveal mask + slide + skew (aturan C5, stagger lewat `delay`). */
export const Word: React.FC<{
  t: number;
  fps: number;
  delay: number;
  text: string;
  size: number;
  color?: string;
  gradient?: string;
  weight?: number;
  dir?: "up" | "left" | "right";
  cfg?: SpringCfg;
  exit?: number; // 0..1, keluar mengarah ke atas
}> = ({t, fps, delay, text, size, color = theme.c.ink, gradient, weight = 700, dir = "up", cfg = theme.spring.snappy, exit = 0}) => {
  const s = sprT(t, fps, delay, cfg);
  const dist = size * 0.9;
  const tx = dir === "left" ? -(1 - s) * dist : dir === "right" ? (1 - s) * dist : 0;
  const ty = dir === "up" ? (1 - s) * dist - exit * size * 0.5 : -exit * size * 0.5;
  const skew = dir === "up" ? (1 - s) * -8 : 0;
  const op = interpolate(s, [0, 0.35, 1], [0, 0.85, 1]) * (1 - exit);
  return (
    <span
      style={{
        display: "inline-block",
        overflow: "hidden",
        verticalAlign: "top",
        padding: "0 0.05em 0.16em",
        marginBottom: "-0.16em",
      }}
    >
      <span
        style={{
          display: "inline-block",
          transform: `translate3d(${tx}px, ${ty}px, 0) skewX(${skew}deg)`,
          opacity: op,
          fontFamily: displayFont,
          fontSize: size,
          fontWeight: weight,
          lineHeight: 1.08,
          letterSpacing: "-0.03em",
          // Teks tetap solid (bukan background-clip:text) agar tidak muncul kotak hitam saat render 3D.
          color: gradient ? theme.c.accent : color,
          textShadow: gradient ? `0 0 28px ${theme.c.accent}40` : undefined,
          marginRight: "0.26em",
          whiteSpace: "pre",
        }}
      >
        {text}
      </span>
    </span>
  );
};
