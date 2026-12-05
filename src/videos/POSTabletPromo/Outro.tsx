import React from "react";
import {AbsoluteFill, useVideoConfig} from "remotion";
import {seg, sprT} from "./helpers";
import {theme} from "./theme";
import {bodyFont, displayFont} from "./fonts";
import {Word} from "./Kinetic";
import {DURATION_SEC, OUTRO_T} from "./timeline";

const Cube: React.FC<{size: number; t: number}> = ({size, t}) => {
  const h = size / 2;
  const f = (tf: string, bg: string): React.CSSProperties => ({position: "absolute", width: size, height: size, transform: tf, background: bg, border: "4px solid #CBC5A8", opacity: 0.92});
  return (
    <div style={{width: size, height: size, perspective: 1000}}>
      <div style={{position: "relative", width: size, height: size, transformStyle: "preserve-3d", transform: `rotateX(-24deg) rotateY(${t * 32}deg)`}}>
        <div style={f(`translateZ(${h}px)`, "linear-gradient(135deg,#4FBF76,#1F8A41)")} />
        <div style={f(`rotateY(180deg) translateZ(${h}px)`, "linear-gradient(135deg,#3FAE66,#17722F)")} />
        <div style={f(`rotateY(90deg) translateZ(${h}px)`, "linear-gradient(135deg,#2D9B54,#146628)")} />
        <div style={f(`rotateY(-90deg) translateZ(${h}px)`, "linear-gradient(135deg,#46B96F,#1A7C37)")} />
        <div style={f(`rotateX(90deg) translateZ(${h}px)`, "linear-gradient(135deg,#9BE0B2,#5CC47F)")} />
        <div style={f(`rotateX(-90deg) translateZ(${h}px)`, "linear-gradient(135deg,#1C6E32,#0F4D21)")} />
      </div>
    </div>
  );
};

export const Outro: React.FC<{t: number; websiteUrl: string}> = ({t, websiteUrl}) => {
  const {fps} = useVideoConfig();
  const cube = sprT(t, fps, OUTRO_T + 0.0, theme.spring.pop);
  const cta = sprT(t, fps, OUTRO_T + 3.35, theme.spring.bouncy);
  const urlS = sprT(t, fps, OUTRO_T + 3.75, theme.spring.snappy);
  const shine = seg(t, OUTRO_T + 1.65, OUTRO_T + 2.65);
  const fadeOut = 1 - seg(t, DURATION_SEC - 0.5, DURATION_SEC);
  const line1 = ["Upgrade", "Sistem", "Tokomu"];
  const line2 = ["agar", "lebih", "terstruktur", "dan", "jelas"];

  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      {/* kubus brand */}
      <div style={{position: "absolute", left: 960 - 95, top: 96, transform: `translateY(${Math.sin(t * 1.5) * 10}px) scale(${cube})`, opacity: Math.min(1, cube * 1.5)}}>
        <Cube size={190} t={t} />
      </div>
      <div style={{position: "absolute", left: 0, right: 0, top: 350, textAlign: "center"}}>
        <div style={{position: "relative", display: "inline-block"}}>
          {line1.map((w, i) => (
            <Word key={i} t={t} fps={fps} text={w} size={128} delay={OUTRO_T + 0.3 + i * 0.1} gradient={i === 0 ? `linear-gradient(120deg, ${theme.c.accent}, ${theme.c.accent2})` : undefined} color={theme.c.ink} weight={700} />
          ))}
          {/* kilau menyapu headline */}
          <div style={{position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none"}}>
            <div style={{position: "absolute", top: -20, bottom: -20, width: 140, left: `${-20 + shine * 140}%`, background: "linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,0.22), rgba(255,255,255,0))", transform: "skewX(-18deg)"}} />
          </div>
        </div>
        <div style={{marginTop: 4}}>
          {line2.map((w, i) => (
            <Word key={i} t={t} fps={fps} text={w} size={72} delay={OUTRO_T + 1.15 + i * 0.09} color={theme.c.mute} weight={500} dir="right" />
          ))}
        </div>
      </div>
      {/* CTA */}
      <div style={{position: "absolute", left: 0, right: 0, top: 740, textAlign: "center", fontFamily: bodyFont}}>
        <div style={{display: "inline-flex", alignItems: "center", gap: 28, padding: "20px 44px 20px 50px", borderRadius: 80, background: `${theme.c.panel}`, border: `2px solid ${theme.c.accent}66`, boxShadow: `0 0 ${40 + Math.sin(t * 3) * 14}px ${theme.c.accent}33`, opacity: Math.min(1, cta * 1.4), transform: `translateY(${(1 - cta) * 90}px) scale(${(0.8 + cta * 0.2) * (1 + Math.sin(t * 3) * 0.012)})`}}>
          <span style={{fontSize: 40, color: theme.c.mute, fontWeight: 500}}>Hubungi kami di website</span>
          <span style={{fontFamily: displayFont, fontSize: 54, fontWeight: 700, padding: "8px 34px", borderRadius: 50, color: "#06302B", background: `linear-gradient(120deg, ${theme.c.accent}, ${theme.c.accent2})`, opacity: Math.min(1, urlS * 1.4), transform: `scale(${0.85 + urlS * 0.15})`}}>
            {websiteUrl}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
