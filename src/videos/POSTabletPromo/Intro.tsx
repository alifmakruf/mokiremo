import React from "react";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {ez, ezInOut, seg, sprT} from "./helpers";
import {theme} from "./theme";
import {bodyFont, displayFont} from "./fonts";
import {Word} from "./Kinetic";

const TEETH = 22;
const TORN = (() => {
  const pts: string[] = ["0 0", "100% 0"];
  for (let i = TEETH; i >= 0; i--) {
    pts.push(`${(i / TEETH) * 100}% ${i % 2 === 0 ? 97 : 100}%`);
  }
  return `polygon(${pts.join(",")})`;
})();

const pen = theme.c.pen;

/** Nota penjualan kertas yang sengaja terlihat berantakan. */
const Receipt: React.FC = () => (
  <div
    style={{
      position: "relative",
      width: 480,
      height: 640,
      background: `linear-gradient(180deg, ${theme.c.paper} 0%, #E9E5D8 100%)`,
      clipPath: TORN,
      boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
      padding: "34px 36px",
      fontFamily: bodyFont,
      color: theme.c.paperInk,
    }}
  >
    <div style={{fontSize: 30, fontWeight: 800, letterSpacing: 5, textAlign: "center"}}>
      NOTA PENJUALAN
    </div>
    <div style={{display: "flex", justifyContent: "space-between", fontSize: 18, marginTop: 10, opacity: 0.75}}>
      <span>No. 0071</span>
      <span>Tgl: ___/___/___</span>
    </div>
    <div style={{height: 2, background: theme.c.paperInk, opacity: 0.35, margin: "14px 0"}} />
    <div style={{fontSize: 20}}>
      Nama : <span style={{color: pen, fontStyle: "italic", fontWeight: 600}}>ranjar g.</span>
    </div>
    <div style={{fontSize: 20, marginTop: 6}}>
      Telp : <span style={{color: pen, fontStyle: "italic", fontWeight: 600}}>0857-0633-66..?</span>
    </div>
    <div style={{height: 2, background: theme.c.paperInk, opacity: 0.35, margin: "14px 0"}} />
    {[
      ["Meja Belajar Hitam", "2", "200.000"],
      ["Kursi Putih", "1", "300.000"],
      ["Lemari ???", "1", "150.000"],
    ].map((r, i) => (
      <div key={i} style={{display: "flex", justifyContent: "space-between", fontSize: 21, marginBottom: 14, color: pen, fontStyle: "italic", fontWeight: 600}}>
        <span style={{textDecoration: i === 2 ? "line-through" : "none"}}>{r[0]}</span>
        <span>{r[1]}</span>
        <span style={{textDecoration: i === 2 ? "line-through" : "none"}}>{r[2]}</span>
      </div>
    ))}
    <div style={{textAlign: "right", color: pen, fontStyle: "italic", fontWeight: 700, fontSize: 22, marginTop: -4}}>
      170.000 (?)
    </div>
    <div style={{height: 2, background: theme.c.paperInk, opacity: 0.35, margin: "18px 0 12px"}} />
    <div style={{display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 800}}>
      <span>TOTAL</span>
      <span style={{color: pen, fontStyle: "italic"}}>500.000</span>
    </div>
    {/* coretan pulpen & bekas kopi (kesan berantakan) */}
    <svg width="480" height="640" style={{position: "absolute", inset: 0}} fill="none" stroke={pen} strokeWidth="2.5" strokeLinecap="round" opacity="0.7">
      <path d="M262 478c30-24 90-24 130-4 24 12 6 36-40 38-46 2-84-12-70-34z" />
      <path d="M60 560c40-14 80 10 120-6s70-8 110 4" />
      <path d="M40 330l50 6M300 276l60-4" strokeWidth="1.6" />
    </svg>
    <div style={{position: "absolute", right: 38, bottom: 70, width: 140, height: 140, borderRadius: "50%", border: "9px solid rgba(120,80,40,0.20)", boxShadow: "inset 0 0 14px rgba(120,80,40,0.12)"}} />
    <div style={{position: "absolute", left: 0, right: 0, top: 318, height: 3, background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.10), transparent)"}} />
  </div>
);

const TEXT_LINES: {words: string[]; hi?: boolean}[] = [
  {words: ["Masih", "menggunakan"]},
  {words: ["nota", "penjualan"], hi: true},
  {words: ["sebagai", "bukti", "pemesanan"]},
  {words: ["barang?"]},
];

export const Intro: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();

  // Nota naik dari bawah (heavy spring + overshoot)
  const nIn = sprT(t, fps, 0.2, theme.spring.heavy);
  const notaY = (1 - nIn) * 1100 + Math.sin(t * 1.7) * 6;
  const notaRot = -4 + (1 - nIn) * 9 + Math.sin(t * 1.3) * 0.9;

  // Coretan silang: dua goresan, nota bergetar tiap goresan menghantam
  const c1 = seg(t, 4.4, 4.85, ez);
  const c2 = seg(t, 4.8, 5.3, ez);
  const shake = [4.55, 5.0].reduce((s, a) => {
    const d = t - a;
    return d > 0 ? s + Math.exp(-d * 9) * Math.sin(d * 55) * 7 : s;
  }, 0);

  // Grup (nota + teks) naik & mengecil
  const g = seg(t, 5.9, 6.9, ezInOut);
  const gScale = 1 - g * 0.4;
  const gY = -g * 250;

  // "Ribettt"
  const letters = ["R", "i", "b", "e", "t", "t", "t"];
  const wob = (i: number) => Math.sin(t * 9 + i * 1.3) * 2.2;

  // Keluar: fade + naik + blur (tablet masuk dari bawah)
  const ex = seg(t, 8.4, 9.1, ezInOut);

  return (
    <AbsoluteFill style={{opacity: 1 - ex, transform: `translateY(${-ex * 70}px)`, filter: ex > 0 ? `blur(${ex * 14}px)` : undefined}}>
      <AbsoluteFill style={{transformOrigin: "960px 540px", transform: `translateY(${gY}px) scale(${gScale})`}}>
        {/* Nota */}
        <div
          style={{
            position: "absolute",
            left: 190,
            top: 200,
            transform: `translate3d(${shake}px, ${notaY}px, 0) rotate(${notaRot}deg)`,
          }}
        >
          <Receipt />
          {/* X merah draw-on */}
          <svg width="480" height="640" style={{position: "absolute", inset: 0, overflow: "visible"}} fill="none" stroke={theme.c.danger} strokeWidth="26" strokeLinecap="round">
            <path d="M46 70 Q250 280 434 590" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c1} />
            <path d="M440 56 Q240 300 40 600" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - c2} />
          </svg>
        </div>

        {/* Teks pertanyaan */}
        <div style={{position: "absolute", left: 790, top: 290, width: 1040}}>
          {TEXT_LINES.map((ln, li) => (
            <div key={li}>
              {ln.words.map((w, wi) => (
                <Word
                  key={wi}
                  t={t}
                  fps={fps}
                  text={w}
                  size={74}
                  delay={1.0 + (li * 2 + wi) * 0.085}
                  weight={700}
                  color={theme.c.ink}
                  gradient={ln.hi ? `linear-gradient(120deg, ${theme.c.accent}, ${theme.c.accent2})` : undefined}
                  dir={li % 2 === 0 ? "up" : "right"}
                />
              ))}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Ribettt */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 690,
          textAlign: "center",
          fontFamily: displayFont,
          fontWeight: 700,
          fontSize: 190,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: theme.c.danger,
          textShadow: `0 0 40px ${theme.c.danger}55`,
        }}
      >
        {letters.map((l, i) => {
          const s = sprT(t, fps, 6.65 + i * 0.07, theme.spring.pop);
          const stretch = i >= 5 ? 1 + 0.12 * (i - 4) * Math.min(1, seg(t, 7.0, 7.4)) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: Math.min(1, s * 1.4),
                transform: `translateY(${(1 - s) * 90 + wob(i)}px) scale(${s}, ${s * stretch}) rotate(${wob(i) * 0.5}deg)`,
                transformOrigin: "50% 100%",
              }}
            >
              {l}
            </span>
          );
        })}
        <svg width="620" height="30" viewBox="0 0 620 30" style={{display: "block", margin: "6px auto 0"}} fill="none" stroke={theme.c.danger} strokeWidth="6" strokeLinecap="round">
          <path d="M6 15 q38 -22 76 0 t76 0 t76 0 t76 0 t76 0 t76 0 t76 0 t76 0" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - seg(t, 7.1, 7.8)} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
