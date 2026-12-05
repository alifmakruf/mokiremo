import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {z} from "zod";
import {theme} from "./theme";
import {bodyFont} from "./fonts";
import {Background} from "./Background";
import {getCamera, type Cam} from "./camera";
import {Intro} from "./Intro";
import {TabletScene} from "./Tablet";
import {Outro} from "./Outro";
import {DURATION_SEC, INTRO_END, OUTRO_IN, SFX, SFX_LEN, TABLET_IN, TABLET_OUT} from "./timeline";
import {VOICE_SCHEDULE} from "./voice";

export {DURATION_SEC};

export const posTabletPromoSchema = z.object({
  websiteUrl: z.string().default("www.websitekamu.com"), // ganti dengan alamat website asli
  enableVoice: z.boolean().default(true),
  enableSfx: z.boolean().default(true),
  enableMusic: z.boolean().default(true),
  voiceVolume: z.number().min(0).max(1).default(1),
  sfxVolume: z.number().min(0).max(1).default(0.8),
  musicVolume: z.number().min(0).max(1).default(0.5),
});
export type PosTabletPromoProps = z.infer<typeof posTabletPromoSchema>;

const Camera: React.FC<{cam: Cam; children: React.ReactNode}> = ({cam, children}) => (
  <AbsoluteFill style={{perspective: 1400, overflow: "hidden"}}>
    <AbsoluteFill
      style={{
        transformStyle: "preserve-3d",
        transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.zoom}) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) rotateZ(${cam.rz}deg)`,
      }}
    >
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Satu klip = satu <Audio> di dalam Sequence yang panjangnya pas dengan file (tidak ada sisa jendela). */
const Clip: React.FC<{at: number; src: string; vol: number; dur: number}> = ({at, src, vol, dur}) => {
  const {fps} = useVideoConfig();
  return (
    <Sequence from={Math.round(at * fps)} durationInFrames={Math.max(1, Math.ceil(dur * fps))} layout="none">
      <Audio src={staticFile(src)} volume={vol} loop={false} />
    </Sequence>
  );
};

export const POSTabletPromoVideo: React.FC<PosTabletPromoProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = getCamera(t);
  const sec = (s: number) => Math.round(s * fps);

  // Musik: fade in/out + ducking saat voice-over
  const musicVol = (f: number) => {
    const ts = f / fps;
    const env = interpolate(ts, [0, 0.8, DURATION_SEC - 2, DURATION_SEC], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
    let duck = 1;
    for (const v of VOICE_SCHEDULE) {
      duck = Math.min(duck, interpolate(ts, [v.start - 0.25, v.start, v.end, v.end + 0.4], [1, 0.45, 0.45, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}));
    }
    return props.musicVolume * 0.5 * env * duck;
  };

  return (
    <AbsoluteFill style={{backgroundColor: theme.c.bg, fontFamily: bodyFont}}>
      <Background t={t} cam={cam} />
      <Camera cam={cam}>
        <Sequence from={0} durationInFrames={sec(INTRO_END + 0.2)} premountFor={fps}>
          <Intro t={t} />
        </Sequence>
        <Sequence from={sec(TABLET_IN - 0.5)} durationInFrames={sec(TABLET_OUT + 1.2 - (TABLET_IN - 0.5))} premountFor={fps}>
          <TabletScene t={t} />
        </Sequence>
        <Sequence from={sec(OUTRO_IN)} durationInFrames={sec(DURATION_SEC - OUTRO_IN)} premountFor={fps}>
          <Outro t={t} websiteUrl={props.websiteUrl} />
        </Sequence>
      </Camera>

      {props.enableMusic && <Audio src={staticFile("music/bed.mp3")} volume={musicVol} />}
      {props.enableSfx && SFX.map((s, i) => <Clip key={`s${i}`} at={s.at} src={`sfx/${s.file}`} vol={s.vol * props.sfxVolume} dur={(SFX_LEN[s.file] ?? 1) + 0.05} />)}
      {props.enableVoice && VOICE_SCHEDULE.map((v) => <Clip key={v.id} at={v.start} src={`voice/${v.id}.mp3`} vol={props.voiceVolume} dur={v.dur + 0.3} />)}
    </AbsoluteFill>
  );
};
