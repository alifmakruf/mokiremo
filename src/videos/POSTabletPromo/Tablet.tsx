import React from "react";
import {AbsoluteFill, interpolate, useVideoConfig} from "remotion";
import {ezInOut, seg, sprT} from "./helpers";
import {theme} from "./theme";
import {bodyFont} from "./fonts";
import {Word} from "./Kinetic";
import {fingerPos} from "./camera";
import {CAPTIONS, SCREEN_START, TABLET_IN, TABLET_OUT, TAPS} from "./timeline";
import {ConfirmScreen, DashboardScreen, LoginScreen, OrderScreen, SearchScreen, VariantScreen} from "./Screens";

const SCREENS = [LoginScreen, DashboardScreen, OrderScreen, SearchScreen, VariantScreen, ConfirmScreen];
const TR = 0.62; // durasi transisi antar halaman (detik)

/** Setiap pergantian halaman memakai transisi berbeda. */
const transition = (k: number, p: number) => {
  switch (k) {
    case 1: // push kiri
      return {
        inn: {transform: `translateX(${(1 - p) * 100}%)`} as React.CSSProperties,
        out: {transform: `translateX(${-p * 28}%)`, opacity: 1 - p * 0.5} as React.CSSProperties,
      };
    case 2: // zoom-through
      return {
        inn: {transform: `scale(${1.14 - 0.14 * p})`, opacity: p} as React.CSSProperties,
        out: {transform: `scale(${1 - 0.08 * p})`, opacity: 1 - p} as React.CSSProperties,
      };
    case 3: // geser naik
      return {
        inn: {transform: `translateY(${(1 - p) * 100}%)`} as React.CSSProperties,
        out: {transform: `translateY(${-p * 18}%)`, opacity: 1 - p * 0.4} as React.CSSProperties,
      };
    case 4: // lingkaran dari titik sentuh
      return {
        inn: {clipPath: `circle(${p * 1500}px at 657px 540px)`} as React.CSSProperties,
        out: {transform: `scale(${1 - 0.05 * p})`} as React.CSSProperties,
      };
    default: { // flip kartu 3D: halaman lama berputar sampai tegak, lalu halaman baru berputar masuk
      const hide: React.CSSProperties = {visibility: "hidden"};
      return {
        inn: (p < 0.5 ? hide : {transform: `perspective(1800px) rotateY(${(1 - p) * 180}deg)`}) as React.CSSProperties,
        out: (p >= 0.5 ? hide : {transform: `perspective(1800px) rotateY(${-p * 180}deg)`}) as React.CSSProperties,
      };
    }
  }
};

const ScreenStack: React.FC<{t: number; fps: number}> = ({t, fps}) => (
  <>
    {SCREENS.map((Sc, i) => {
      const st = i === 0 ? 0 : SCREEN_START[i];
      const nextSt = i < SCREENS.length - 1 ? SCREEN_START[i + 1] : 9999;
      if (t < st || t > nextSt + TR) return null;
      let style: React.CSSProperties = {};
      if (i > 0 && t < st + TR) {
        style = transition(i, seg(t, st, st + TR, ezInOut)).inn;
      } else if (t >= nextSt) {
        style = transition(i + 1, seg(t, nextSt, nextSt + TR, ezInOut)).out;
      }
      return (
        <div key={i} style={{position: "absolute", inset: 0, zIndex: t >= nextSt ? 1 : 2, ...style}}>
          <Sc t={t} fps={fps} />
        </div>
      );
    })}
  </>
);

const Finger: React.FC<{t: number}> = ({t}) => {
  const p = fingerPos(t);
  const op = seg(t, 12.0, 12.4);
  let press = 0;
  for (const tp of TAPS) {
    press = Math.max(press, interpolate(t - tp.t, [-0.1, 0, 0.22], [0, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}));
  }
  return (
    <>
      {TAPS.map((tp, i) => {
        const d = (t - tp.t) / 0.7;
        if (d < 0 || d > 1) return null;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: tp.x - 70,
              top: tp.y - 70,
              width: 140,
              height: 140,
              borderRadius: "50%",
              border: `5px solid ${theme.c.accent}`,
              opacity: (1 - d) * 0.9,
              transform: `scale(${0.3 + d * 1.1})`,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          left: p.x - 38,
          top: p.y - 38,
          width: 76,
          height: 76,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.75), rgba(255,255,255,0.28))",
          border: "3px solid rgba(255,255,255,0.9)",
          boxShadow: "0 10px 30px rgba(0,0,0,0.35), 0 0 0 8px rgba(34,184,208,0.18)",
          opacity: op,
          transform: `scale(${1 - 0.28 * press})`,
          zIndex: 50,
        }}
      />
    </>
  );
};

const CaptionPanel: React.FC<{t: number; fps: number}> = ({t, fps}) => (
  <div style={{position: "absolute", left: 1210, top: 250, width: 580, height: 600, fontFamily: bodyFont}}>
    {CAPTIONS.map((c, i) => {
      const next = i < CAPTIONS.length - 1 ? CAPTIONS[i + 1].at : TABLET_OUT;
      if (t < c.at - 0.1 || t > next + 0.1) return null;
      const ex = seg(t, next - 0.35, next + 0.05); // keluar selesai sebelum caption berikutnya muncul
      const words = c.title.split(" ");
      const tagS = sprT(t, fps, c.at + 0.1, theme.spring.snappy);
      const descS = sprT(t, fps, c.at + 0.55, theme.spring.soft);
      const pillS = sprT(t, fps, c.at + 0.85, theme.spring.bouncy);
      return (
        <div key={i} style={{position: "absolute", inset: 0, opacity: 1 - ex, transform: `translateY(${-ex * 50}px)`}}>
          <div
            style={{
              display: "inline-block",
              padding: "6px 20px",
              borderRadius: 12,
              fontSize: 32,
              fontWeight: 600,
              letterSpacing: 3,
              color: theme.c.accent,
              background: `${theme.c.accent}1A`,
              border: `1px solid ${theme.c.accent}55`,
              opacity: tagS,
              transform: `translateX(${(1 - tagS) * -60}px)`,
            }}
          >
            {c.tag}
          </div>
          <div style={{marginTop: 26}}>
            {words.map((w, wi) => (
              <Word key={wi} t={t} fps={fps} text={w} size={72} delay={c.at + 0.25 + wi * 0.07} color={theme.c.ink} gradient={wi === words.length - 1 ? `linear-gradient(120deg, ${theme.c.accent}, ${theme.c.accent2})` : undefined} />
            ))}
          </div>
          <div style={{marginTop: 22, fontSize: 36, lineHeight: 1.35, color: theme.c.mute, opacity: descS, transform: `translateY(${(1 - descS) * 24}px)`}}>
            {c.desc}
          </div>
          <div
            style={{
              marginTop: 28,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 24px",
              borderRadius: 40,
              fontSize: 32,
              fontWeight: 600,
              color: "#06302B",
              background: `linear-gradient(120deg, ${theme.c.accent}, ${theme.c.accent2})`,
              opacity: Math.min(1, pillS * 1.4),
              transform: `scale(${0.7 + pillS * 0.3})`,
              transformOrigin: "left center",
            }}
          >
            <span>✓</span>
            {c.pill}
          </div>
        </div>
      );
    })}
    {/* indikator langkah */}
    <div style={{position: "absolute", left: 0, bottom: 6, display: "flex", gap: 12}}>
      {CAPTIONS.map((c, i) => {
        const next = i < CAPTIONS.length - 1 ? CAPTIONS[i + 1].at : TABLET_OUT;
        const active = t >= c.at && t < next;
        return <div key={i} style={{width: active ? 46 : 14, height: 14, borderRadius: 7, background: active ? theme.c.accent : "rgba(232,236,244,0.22)"}} />;
      })}
    </div>
  </div>
);

export const TabletScene: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();

  const rise = sprT(t, fps, TABLET_IN, {damping: 13, stiffness: 60, mass: 1.5});
  const ex = seg(t, TABLET_OUT, TABLET_OUT + 0.8, ezInOut);

  const y = (1 - rise) * 1000 + ex * 340 + Math.sin(t * 1.2) * 8;
  const rotX = (1 - rise) * 38 + 5;
  const rotY = -14 + Math.sin(t * 0.5) * 3;
  const rotZ = Math.sin(t * 0.7) * 0.6;
  const glare = ((t * 0.18) % 1) * 160 - 30;

  return (
    <AbsoluteFill style={{opacity: 1 - ex, perspective: 1800}}>
      <div
        style={{
          position: "absolute",
          left: 168,
          top: 208,
          width: 985,
          height: 665,
          transformStyle: "preserve-3d",
          transform: `translateY(${y}px) rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
        }}
      >
        {/* bayangan lantai */}
        <div style={{position: "absolute", left: 40, right: 40, bottom: -70, height: 90, background: "radial-gradient(closest-side, rgba(0,0,0,0.55), rgba(0,0,0,0))", transform: "translateZ(-80px)"}} />
        {/* ketebalan bodi */}
        <div style={{position: "absolute", inset: 0, borderRadius: 48, background: "#0A1016", transform: "translateZ(-18px)"}} />
        {/* bodi */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 48,
            background: "linear-gradient(145deg, #2B3744 0%, #10181F 60%, #1A2530 100%)",
            boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.14), 0 30px 50px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{position: "absolute", left: 28, top: 28, width: 929, height: 609, borderRadius: 20, overflow: "hidden", background: theme.app.bg}}>
            <div style={{position: "absolute", left: 0, top: 0, width: 1366, height: 896, transform: "scale(0.68)", transformOrigin: "0 0", fontFamily: bodyFont}}>
              <ScreenStack t={t} fps={fps} />
              <Finger t={t} />
            </div>
            {/* pantulan kaca */}
            <div style={{position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${glare - 12}%, rgba(255,255,255,0.10) ${glare}%, rgba(255,255,255,0) ${glare + 12}%)`, pointerEvents: "none"}} />
          </div>
          <div style={{position: "absolute", left: 11, top: 322, width: 8, height: 8, borderRadius: "50%", background: "#05080B", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.18)"}} />
        </div>
      </div>
      <div style={{opacity: 1 - ex, transform: `translateY(${ex * 120}px)`}}>
        <CaptionPanel t={t} fps={fps} />
      </div>
    </AbsoluteFill>
  );
};
