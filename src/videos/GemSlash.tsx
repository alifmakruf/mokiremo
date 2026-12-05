import React, { useEffect, useLayoutEffect, useMemo } from "react";
import {
    AbsoluteFill,
    Audio,
    Easing,
    interpolate,
    random,
    Sequence,
    spring,
    staticFile,
    useCurrentFrame,
    useVideoConfig,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

// ============================================================================
// PARAMETER (bisa diubah langsung di panel kanan Remotion Studio)
// ============================================================================
export const gemSlashSchema = z.object({
    // Background & Komposisi
    transparentBg: z.boolean().default(true), // true: background transparan (alpha channel); false: pakai bgColor solid
    bgColor: zColor().default("#04050a"), // warna latar jika transparentBg dimatikan
    enableWave: z.boolean().default(false), // efek gelombang kejut (shockwave ring) saat tebasan mengenai gem
    enableFade: z.boolean().default(false), // fade in/out gelap di awal & akhir video (matikan bila ingin transparan penuh)

    // Efek Suara (Audio SFX dari folder public)
    enableAudio: z.boolean().default(true), // aktifkan sound effect tebasan & benturan kristal
    hitVolume: z.number().min(0).max(1).default(0.85), // volume benturan kristal (crystal-hit-*.wav)
    whooshVolume: z.number().min(0).max(1).default(0.65), // volume desingan tebasan (slash-whoosh.wav)
    whooshLeadFrames: z.number().min(0).max(20).default(6), // jeda suara whoosh mendahului benturan kristal (dalam frame)
    audioTimingOffset: z.number().min(-10).max(10).default(0), // kalibrasi geser audio (+ maju / - mundur frame)

    // Animasi & SFX Kemunculan / Kepergian Gem
    enableGemIntroWhoosh: z.boolean().default(true), // bunyi slash-whoosh saat gem muncul di awal video
    gemIntroFrame: z.number().min(0).max(30).default(2), // frame dimulainya whoosh saat gem masuk
    enableGemExit: z.boolean().default(true), // animasi gem keluar/menghilang di akhir video
    enableGemOutroWhoosh: z.boolean().default(true), // bunyi slash-whoosh saat gem keluar di akhir video
    gemExitFramesBeforeEnd: z.number().min(10).max(60).default(32), // berapa frame sebelum akhir video gem mulai keluar

    // Warna: 1 aksen utama + 1 pendukung + putih-panas untuk inti tebasan
    primaryColor: zColor().default("#6fe7ff"), // aksen utama (icy cyan)
    secondaryColor: zColor().default("#8b6bff"), // aksen pendukung (violet)
    coreColor: zColor().default("#F4F8FF"), // inti tebasan / kilau gem

    // Karakter gerak
    slashSpeedRatio: z.number().min(2).max(40).default(18), // kecepatan depan : belakang
    glowIntensity: z.number().min(0).max(2).default(1),
    cameraMotionIntensity: z.number().min(0).max(2).default(1),
    particleCount: z.number().min(0).max(200).default(90),
    grainOpacity: z.number().min(0).max(0.2).default(0), // film grain noise (0 = mati / transparan bersih, hemat rendering)
});

export type GemSlashProps = z.infer<typeof gemSlashSchema>;

// ============================================================================
// HELPER MATEMATIKA
// ============================================================================
const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const mod1 = (x: number) => ((x % 1) + 1) % 1;

type Palette = {
    base: THREE.Color;
    a: THREE.Color;
    b: THREE.Color;
    core: THREE.Color;
};

// ============================================================================
// TABEL ORBIT: kecepatan sudut bergantung POSISI
//   di belakang gem (sin(theta) < 0)  -> pelan (1x)
//   di depan gem    (sin(theta) > 0)  -> melesat (sampai `ratio`x)
// Tabel dinormalisasi supaya 1 putaran = persis 1 siklus, jadi bisa looping
// mulus dan tidak ada "patah" kecepatan.
// ============================================================================
const TABLE_N = 720;

type OrbitTable = { theta: Float32Array; time: Float32Array };

const buildOrbitTable = (ratio: number): OrbitTable => {
    const omega = (th: number) =>
        1 + (ratio - 1) * Math.pow(Math.max(0, Math.sin(th)), 1.6);
    const theta = new Float32Array(TABLE_N + 1);
    const time = new Float32Array(TABLE_N + 1);
    const d = TAU / TABLE_N;
    let t = 0;
    for (let i = 0; i <= TABLE_N; i++) {
        theta[i] = i * d;
        if (i > 0) t += d / omega((i - 0.5) * d);
        time[i] = t;
    }
    for (let i = 0; i <= TABLE_N; i++) time[i] /= t;
    return { theta, time };
};

const thetaAt = (table: OrbitTable, tau: number) => {
    const t = mod1(tau);
    let lo = 0;
    let hi = TABLE_N;
    while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (table.time[mid] <= t) lo = mid;
        else hi = mid;
    }
    const span = table.time[hi] - table.time[lo];
    const f = span > 0 ? (t - table.time[lo]) / span : 0;
    return table.theta[lo] + (table.theta[hi] - table.theta[lo]) * f;
};

// ============================================================================
// KONFIGURASI TIGA SLASH (tiap slash sengaja berbeda: fase, radius, kemiringan,
// arah, panjang, dan jumlah putaran -> ritme tidak seragam)
// ============================================================================
type SlashCfg = {
    revs: number; // jumlah putaran dalam satu video
    phase: number; // offset fase (0..1)
    radius: number;
    tiltX: number;
    tiltZ: number;
    dir: 1 | -1; // arah tebasan
    width: number;
    lengthMax: number; // panjang ekor maksimum (radian) saat melesat
    tone: "a" | "b";
    delay: number; // frame munculnya
};

const SLASHES: SlashCfg[] = [
    { revs: 2, phase: 0.58, radius: 2.05, tiltX: 0.3, tiltZ: -0.55, dir: 1, width: 0.22, lengthMax: 1.9, tone: "a", delay: 40 },
    { revs: 3, phase: 0.5, radius: 2.55, tiltX: -0.28, tiltZ: 0.85, dir: -1, width: 0.17, lengthMax: 1.5, tone: "b", delay: 58 },
    { revs: 2, phase: 0.85, radius: 1.78, tiltX: 0.62, tiltZ: 1.45, dir: 1, width: 0.26, lengthMax: 2.2, tone: "a", delay: 76 },
];

// arah tebasan di layar (dipakai untuk goresan kilat saat "mengenai" gem)
const screenAngle = (cfg: SlashCfg) => {
    const v = new THREE.Vector3(-cfg.dir, 0, 0).applyEuler(
        new THREE.Euler(cfg.tiltX, 0, cfg.tiltZ),
    );
    return Math.atan2(v.y, v.x);
};

// Hitung frame persis saat tebasan menghantam gem (sinkron visual & audio)
const getSlashHits = (slashSpeedRatio: number, duration: number) => {
    const table = buildOrbitTable(slashSpeedRatio);
    const tauHit = table.time[TABLE_N / 4];
    const hits: Array<{ slashIndex: number; frame: number }> = [];

    SLASHES.forEach((s, idx) => {
        for (let k = 0; k < s.revs; k++) {
            const uHit = mod1((tauHit - s.phase + k) / s.revs);
            const f = Math.round(uHit * duration);
            if (f >= s.delay && f < duration - 10) {
                hits.push({ slashIndex: idx, frame: f });
            }
        }
    });

    return hits.sort((a, b) => a.frame - b.frame);
};

// ============================================================================
// TEKSTUR PROSEDURAL (tanpa file gambar)
// ============================================================================
type Textures = {
    glow: THREE.Texture;
    ring: THREE.Texture;
    streak: THREE.Texture;
};

const makeTexture = (
    draw: (ctx: CanvasRenderingContext2D, s: number) => void,
    size = 256,
) => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (ctx) draw(ctx, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
};

let texCache: Textures | null = null;
const getTextures = (): Textures => {
    if (texCache) return texCache;
    const glow = makeTexture((ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.12, "rgba(255,255,255,0.6)");
        g.addColorStop(0.35, "rgba(255,255,255,0.16)");
        g.addColorStop(0.7, "rgba(255,255,255,0.03)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
    });
    const ring = makeTexture((ctx, s) => {
        const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.72, "rgba(255,255,255,0)");
        g.addColorStop(0.9, "rgba(255,255,255,0.9)");
        g.addColorStop(0.96, "rgba(255,255,255,0.25)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
    });
    const streak = makeTexture((ctx, s) => {
        ctx.translate(s / 2, s / 2);
        ctx.scale(1, 0.07);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s / 2);
        g.addColorStop(0, "rgba(255,255,255,1)");
        g.addColorStop(0.25, "rgba(255,255,255,0.7)");
        g.addColorStop(0.6, "rgba(255,255,255,0.18)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(-s / 2, -s / 2 / 0.07, s, s / 0.07);
    });
    texCache = { glow, ring, streak };
    return texCache;
};

// ============================================================================
// GEOMETRI GEM: bintang 4 sudut bersisi banyak (faceted), flat shading
// ============================================================================
const buildGemGeometry = () => {
    const rOut = 1.25;
    const rIn = 0.46;
    const h = 0.62;
    const midZ = 0.3;
    const midScale = 0.5;
    const outline: THREE.Vector3[] = [];
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? rOut : rIn;
        outline.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    const verts: number[] = [];
    const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) =>
        verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for (const sgn of [1, -1]) {
        const mid = outline.map(
            (p) => new THREE.Vector3(p.x * midScale, p.y * midScale, sgn * midZ),
        );
        const apex = new THREE.Vector3(0, 0, sgn * h);
        for (let i = 0; i < 8; i++) {
            const j = (i + 1) % 8;
            tri(outline[i], outline[j], mid[j]);
            tri(outline[i], mid[j], mid[i]);
            tri(mid[i], mid[j], apex);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    return g;
};

// ============================================================================
// GEOMETRI BILAH TEBASAN (ribbon melengkung, runcing, ekor memudar)
// ============================================================================
type BladeOpts = {
    headTheta: number;
    arcLen: number;
    radius: number;
    dir: 1 | -1;
    width: number;
    segs: number;
    c0: THREE.Color;
    c1: THREE.Color;
    alpha: number;
};

const buildBlade = (o: BladeOpts) => {
    const { segs } = o;
    const pos = new Float32Array((segs + 1) * 2 * 3);
    const col = new Float32Array((segs + 1) * 2 * 4);
    const idx: number[] = [];
    const tmp = new THREE.Color();
    for (let i = 0; i <= segs; i++) {
        const s = i / segs;
        const a = o.headTheta - s * o.arcLen;
        const cx = o.dir * Math.cos(a);
        const cz = Math.sin(a);
        const w = o.width * smooth(0, 0.1, s) * Math.pow(1 - s, 1.15);
        const rIn = o.radius - w * 0.3;
        const rOut = o.radius + w * 0.7;
        pos.set([cx * rIn, 0, cz * rIn, cx * rOut, 0, cz * rOut], i * 6);
        tmp.copy(o.c0).lerp(o.c1, Math.pow(s, 0.7));
        const al = Math.pow(1 - s, 1.3) * o.alpha;
        col.set([tmp.r, tmp.g, tmp.b, al, tmp.r, tmp.g, tmp.b, al], i * 8);
        if (i < segs) {
            const k = i * 2;
            idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 4));
    g.setIndex(new THREE.BufferAttribute(Uint16Array.from(idx), 1));
    return g;
};

const buildRingLine = (radius: number, dir: 1 | -1) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU;
        pts.push(
            new THREE.Vector3(dir * Math.cos(a) * radius, 0, Math.sin(a) * radius),
        );
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
};

// ============================================================================
// KOMPONEN KECIL
// ============================================================================
const RendererSetup: React.FC = () => {
    const { gl } = useThree();
    useLayoutEffect(() => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
    }, [gl]);
    return null;
};

// Ruang studio prosedural: panel cahaya (softbox) -> pantulan bergaris di facet
const StudioEnvironment: React.FC<{ pal: Palette }> = ({ pal }) => {
    const { gl, scene } = useThree();
    const envTex = useMemo(() => {
        const pm = new THREE.PMREMGenerator(gl);
        const env = new THREE.Scene();
        env.background = new THREE.Color("#020306");
        const panel = (
            color: THREE.Color,
            power: number,
            w: number,
            h: number,
            x: number,
            y: number,
            z: number,
        ) => {
            const m = new THREE.Mesh(
                new THREE.PlaneGeometry(w, h),
                new THREE.MeshBasicMaterial({
                    color: color.clone().multiplyScalar(power),
                    side: THREE.DoubleSide,
                }),
            );
            m.position.set(x, y, z);
            m.lookAt(0, 0, 0);
            env.add(m);
        };
        panel(pal.core, 9, 14, 2.4, 0, 9, 3);
        panel(pal.a, 7, 3, 12, -9, 0, 2);
        panel(pal.b, 6, 3, 12, 9, 1, -1);
        panel(pal.core, 2.5, 10, 1.2, 0, -7, 5);
        panel(pal.a, 3.5, 7, 7, 0, 2, -10);
        const rt = pm.fromScene(env, 0.02);
        pm.dispose();
        env.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (mesh.isMesh) {
                mesh.geometry.dispose();
                (mesh.material as THREE.Material).dispose();
            }
        });
        return rt.texture;
    }, [gl, pal]);
    useLayoutEffect(() => {
        const prev = scene.environment;
        scene.environment = envTex;
        scene.environmentIntensity = 1.25;
        return () => {
            scene.environment = prev;
        };
    }, [scene, envTex]);
    return null;
};

const CameraRig: React.FC<{
    frame: number;
    duration: number;
    intensity: number;
    impact: number;
}> = ({ frame, duration, intensity, impact }) => {
    const { camera, invalidate } = useThree();
    useLayoutEffect(() => {
        const u = frame / duration;
        const m = intensity;
        // kamera mulai dekat di gem, lalu mundur membuka ruang saat slash muncul
        const pull = interpolate(frame, [0, 150], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
        });
        const push = interpolate(frame, [duration - 50, duration], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.in(Easing.quad),
        });
        const dist = 8.8 + 2.7 * pull - 0.9 * push;
        const x = Math.sin(TAU * u + 0.6) * 0.85 * m;
        const y = Math.sin(TAU * 2 * u) * 0.38 * m + 0.1;
        const z = dist + Math.cos(TAU * u) * 0.25 * m;
        const shake = impact * 0.035 * m;
        camera.position.set(
            x + Math.sin(frame * 2.3) * shake,
            y + Math.cos(frame * 2.9) * shake,
            z,
        );
        camera.lookAt(-x * 0.12, -y * 0.1, 0);
        camera.rotateZ(Math.sin(TAU * u) * 0.018 * m);
        camera.updateMatrixWorld();
        invalidate();
    });
    return null;
};

// Background gradien + halo yang berdenyut mengikuti tebasan + dithering anti-banding
const BG_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const BG_FRAG = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uA;
uniform vec3 uB;
uniform float uPulse;
uniform float uGlow;
uniform float uIntro;
uniform float uSeed;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 p = vUv - 0.5;
  p.x *= 1.73;
  float r = length(p);
  vec3 col = uBase;
  col += uA * exp(-r * r * 5.5) * (0.20 + 0.45 * uPulse) * uGlow * uIntro;
  col += uB * exp(-length(p - vec2(0.55, -0.22)) * 2.6) * 0.07 * uGlow;
  col += uA * exp(-length(p - vec2(-0.6, 0.3)) * 3.0) * 0.04 * uGlow;
  col *= mix(1.0, 0.55, smoothstep(0.35, 1.0, r));
  col += (hash(gl_FragCoord.xy + uSeed) - 0.5) * (1.5 / 255.0);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const Backdrop: React.FC<{
    pal: Palette;
    pulse: number;
    glow: number;
    intro: number;
    seed: number;
}> = ({ pal, pulse, glow, intro, seed }) => {
    const uniforms = useMemo(
        () => ({
            uBase: { value: new THREE.Color() },
            uA: { value: new THREE.Color() },
            uB: { value: new THREE.Color() },
            uPulse: { value: 0 },
            uGlow: { value: 1 },
            uIntro: { value: 0 },
            uSeed: { value: 0 },
        }),
        [],
    );
    useLayoutEffect(() => {
        uniforms.uBase.value.copy(pal.base);
        uniforms.uA.value.copy(pal.a);
        uniforms.uB.value.copy(pal.b);
        uniforms.uPulse.value = pulse;
        uniforms.uGlow.value = glow;
        uniforms.uIntro.value = intro;
        uniforms.uSeed.value = seed;
    });
    return (
        <mesh position={[0, 0, -16]} renderOrder={-10}>
            <planeGeometry args={[52, 30]} />
            <shaderMaterial
                uniforms={uniforms}
                vertexShader={BG_VERT}
                fragmentShader={BG_FRAG}
                depthWrite={false}
                depthTest={false}
            />
        </mesh>
    );
};

// Debu cahaya melayang: bereaksi (terdorong + terang) saat tebasan mengenai gem
const Dust: React.FC<{
    frame: number;
    duration: number;
    count: number;
    impact: number;
    pal: Palette;
    tex: THREE.Texture;
}> = ({ frame, duration, count, impact, pal, tex }) => {
    const base = useMemo(
        () =>
            Array.from({ length: count }, (_, i) => ({
                x: (random(`dx${i}`) - 0.5) * 17,
                y: (random(`dy${i}`) - 0.5) * 9.5,
                z: -6 + random(`dz${i}`) * 9,
                ph: random(`dp${i}`),
                sp: 1 + Math.floor(random(`ds${i}`) * 2),
                amp: 0.15 + random(`da${i}`) * 0.55,
                mix: random(`dm${i}`),
            })),
        [count],
    );
    const geo = useMemo(() => {
        const u = frame / duration;
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const c = new THREE.Color();
        base.forEach((b, i) => {
            const a = (u * b.sp + b.ph) * TAU;
            let x = b.x + Math.sin(a) * b.amp;
            let y = b.y + Math.cos(a) * b.amp * 0.8;
            const d = Math.hypot(x, y) + 0.001;
            const push = (impact * 0.5) / (1 + d * 0.4);
            x += (x / d) * push;
            y += (y / d) * push;
            pos[i * 3] = x;
            pos[i * 3 + 1] = y;
            pos[i * 3 + 2] = b.z;
            const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin((u * b.sp * 2 + b.ph * 3) * TAU));
            const depth = interpolate(b.z, [-6, 3], [0.4, 1]);
            const k = tw * depth * (0.45 + impact * 0.8);
            c.copy(pal.a).lerp(pal.core, b.mix * 0.8).multiplyScalar(k);
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        });
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        return g;
    }, [frame, duration, count, impact, base, pal]);
    useEffect(() => () => geo.dispose(), [geo]);
    return (
        <points geometry={geo}>
            <pointsMaterial
                size={0.2}
                map={tex}
                vertexColors
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                sizeAttenuation
                toneMapped={false}
            />
        </points>
    );
};

const Glow: React.FC<{
    tex: THREE.Texture;
    color: THREE.Color;
    opacity: number;
    scale: [number, number];
    position: [number, number, number];
    rotation?: number;
    depthTest?: boolean;
}> = ({ tex, color, opacity, scale, position, rotation = 0, depthTest = true }) => (
    <sprite position={position} scale={[scale[0], scale[1], 1]}>
        <spriteMaterial
            map={tex}
            color={color}
            opacity={clamp01(opacity)}
            transparent
            depthWrite={false}
            depthTest={depthTest}
            blending={THREE.AdditiveBlending}
            rotation={rotation}
            toneMapped={false}
        />
    </sprite>
);

// ============================================================================
// GEM
// ============================================================================
const Gem: React.FC<{
    pal: Palette;
    rotation: [number, number, number];
    position: [number, number, number];
    scale: number;
    impact: number;
}> = ({ pal, rotation, position, scale, impact }) => {
    const geo = useMemo(() => buildGemGeometry(), []);
    const edges = useMemo(() => new THREE.EdgesGeometry(geo, 12), [geo]);
    const tint = useMemo(
        () => pal.a.clone().lerp(pal.core, 0.5),
        [pal],
    );
    return (
        <group position={position} rotation={rotation} scale={scale}>
            <mesh geometry={geo}>
                <meshPhysicalMaterial
                    color={tint}
                    metalness={0.9}
                    roughness={0.16}
                    clearcoat={1}
                    clearcoatRoughness={0.05}
                    iridescence={0.5}
                    iridescenceIOR={1.6}
                    flatShading
                    side={THREE.DoubleSide}
                    emissive={pal.a}
                    emissiveIntensity={0.04 + Math.min(1.2, impact) * 0.85}
                    polygonOffset
                    polygonOffsetFactor={1}
                    polygonOffsetUnits={1}
                />
            </mesh>
            <lineSegments geometry={edges}>
                <lineBasicMaterial
                    color={pal.core}
                    transparent
                    opacity={0.14 + Math.min(1, impact) * 0.5}
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                    toneMapped={false}
                />
            </lineSegments>
        </group>
    );
};

// ============================================================================
// SLASH
// ============================================================================
const SlashView: React.FC<{
    cfg: SlashCfg;
    theta: number;
    fast: number;
    reveal: number;
    pal: Palette;
    tex: Textures;
    glow: number;
}> = ({ cfg, theta, fast, reveal, pal, tex, glow }) => {
    const accent = cfg.tone === "a" ? pal.a : pal.b;
    const radius = cfg.radius * (0.6 + 0.4 * reveal);
    const arcLen = lerp(0.34, cfg.lengthMax, Math.pow(fast, 0.7));
    const width = cfg.width * (0.7 + 0.6 * fast);
    const alpha =
        (0.3 + 0.7 * Math.pow(fast, 0.6)) * Math.min(1, reveal) * glow;

    const geos = useMemo(() => {
        const hot = pal.core.clone().multiplyScalar(2.2);
        const aHead = accent.clone().multiplyScalar(1.5);
        const aTail = accent.clone().multiplyScalar(0.55);
        return {
            halo: buildBlade({
                headTheta: theta,
                arcLen: arcLen * 1.05,
                radius,
                dir: cfg.dir,
                width: width * 2.6,
                segs: 56,
                c0: aHead,
                c1: aTail,
                alpha: alpha * 0.38,
            }),
            core: buildBlade({
                headTheta: theta,
                arcLen,
                radius,
                dir: cfg.dir,
                width: width * 0.75,
                segs: 56,
                c0: hot,
                c1: aHead,
                alpha,
            }),
        };
    }, [theta, arcLen, radius, width, alpha, cfg.dir, pal, accent]);
    useEffect(
        () => () => {
            geos.halo.dispose();
            geos.core.dispose();
        },
        [geos],
    );
    const ringGeo = useMemo(
        () => buildRingLine(radius, cfg.dir),
        [radius, cfg.dir],
    );
    useEffect(() => () => ringGeo.dispose(), [ringGeo]);

    const hx = cfg.dir * Math.cos(theta) * radius;
    const hz = Math.sin(theta) * radius;
    const bladeMat = (
        <meshBasicMaterial
            vertexColors
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
        />
    );

    return (
        <group rotation={[cfg.tiltX, 0, cfg.tiltZ]}>
            {/* jejak orbit sangat tipis, menyala sedikit saat tebasan lewat */}
            <lineLoop geometry={ringGeo}>
                <lineBasicMaterial
                    color={accent}
                    transparent
                    opacity={(0.05 + 0.1 * fast) * reveal}
                    depthWrite={false}
                    toneMapped={false}
                />
            </lineLoop>
            <mesh geometry={geos.halo}>{bladeMat}</mesh>
            <mesh geometry={geos.core}>{bladeMat}</mesh>
            <Glow
                tex={tex.glow}
                color={accent.clone().multiplyScalar(1.6)}
                opacity={(0.25 + 0.75 * fast) * reveal * glow}
                scale={[(0.55 + 1.9 * fast) * reveal, (0.55 + 1.9 * fast) * reveal]}
                position={[hx, 0, hz]}
            />
            <pointLight
                position={[hx, 0.3, hz]}
                color={accent}
                intensity={16 * fast * reveal * glow}
                distance={9}
                decay={2}
            />
        </group>
    );
};

// ============================================================================
// SCENE 3D
// ============================================================================
type SceneProps = {
    frame: number;
    fps: number;
    duration: number;
    p: GemSlashProps;
};

const GemScene: React.FC<SceneProps> = ({ frame, fps, duration, p }) => {
    const u = frame / duration;
    const tex = useMemo(() => getTextures(), []);
    const pal = useMemo<Palette>(
        () => ({
            base: new THREE.Color(p.bgColor),
            a: new THREE.Color(p.primaryColor),
            b: new THREE.Color(p.secondaryColor),
            core: new THREE.Color(p.coreColor),
        }),
        [p.bgColor, p.primaryColor, p.secondaryColor, p.coreColor],
    );
    const table = useMemo(
        () => buildOrbitTable(p.slashSpeedRatio),
        [p.slashSpeedRatio],
    );
    const tauHit = table.time[TABLE_N / 4]; // saat slash tepat di depan gem

    const slashes = SLASHES.map((cfg) => {
        const reveal = spring({
            frame: frame - cfg.delay,
            fps,
            config: { damping: 22, stiffness: 55, mass: 1 },
        });
        const theta = thetaAt(table, u * cfg.revs + cfg.phase);
        const fast = Math.pow(Math.max(0, Math.sin(theta)), 1.6);
        // frame sejak tebasan terakhir "mengenai" gem (loop-safe)
        let dt = 9999;
        for (let k = 0; k < cfg.revs; k++) {
            const uHit = mod1((tauHit - cfg.phase + k) / cfg.revs);
            dt = Math.min(dt, mod1(u - uHit) * duration);
        }
        const hit = Math.exp(-dt / 10) * smooth(-1, 1.5, dt) * reveal * reveal;
        return { cfg, reveal, theta, fast, dt, hit };
    });

    const spawn = frame >= 10 ? Math.exp(-(frame - 10) / 16) : 0;
    const impact = Math.min(
        1.5,
        slashes.reduce((s, x) => s + x.hit, 0) + spawn * 0.9,
    );
    const kick = slashes.reduce(
        (s, x) => s + x.hit * Math.cos(x.dt * 0.6) * x.cfg.dir,
        0,
    );

    // Gem: muncul dengan spring + berputar masuk, lalu melayang pelan
    const gemIn = spring({
        frame: frame - 4,
        fps,
        config: { damping: 13, stiffness: 70, mass: 1.15 },
    });
    const exitFrame = duration - p.gemExitFramesBeforeEnd;
    const gemOut = p.enableGemExit
        ? spring({
              frame: frame - exitFrame,
              fps,
              config: { damping: 14, stiffness: 85, mass: 0.9 },
          })
        : 0;

    const scaleFactor = clamp01(1 - gemOut);
    const gemScale =
        (0.12 + 0.88 * gemIn) * (1 + 0.04 * Math.min(1, impact)) * scaleFactor;
    const rot: [number, number, number] = [
        Math.sin(TAU * 2 * u + 1.0) * 0.22 + kick * 0.05,
        Math.sin(TAU * u) * 0.55 - (1 - gemIn) * 2.6 + kick * 0.1 + gemOut * 3.2,
        u * (Math.PI / 2) + kick * 0.06 - gemOut * 1.5,
    ];
    const floatY = Math.sin(TAU * 2 * u + 0.4) * 0.1 * scaleFactor;

    const introGlow = smooth(0, 40, frame) * scaleFactor;
    const glow = p.glowIntensity;

    return (
        <>
            <RendererSetup />
            <StudioEnvironment pal={pal} />
            <CameraRig
                frame={frame}
                duration={duration}
                intensity={p.cameraMotionIntensity}
                impact={impact}
            />
            {!p.transparentBg && <color attach="background" args={[p.bgColor]} />}
            <ambientLight intensity={0.08} />

            {!p.transparentBg && (
                <Backdrop
                    pal={pal}
                    pulse={Math.min(1.2, impact)}
                    glow={glow}
                    intro={introGlow}
                    seed={(frame * 7.13) % 1000}
                />
            )}
            <Dust
                frame={frame}
                duration={duration}
                count={p.particleCount}
                impact={Math.min(1.2, impact)}
                pal={pal}
                tex={tex.glow}
            />

            {/* halo di belakang gem */}
            <Glow
                tex={tex.glow}
                color={pal.a.clone().multiplyScalar(1.3)}
                opacity={(0.3 + 0.4 * Math.min(1, impact)) * introGlow * glow}
                scale={[7.5 * (1 + 0.15 * impact), 7.5 * (1 + 0.15 * impact)]}
                position={[0, 0, -1.1]}
            />

            <Gem
                pal={pal}
                rotation={rot}
                position={[0, floatY, 0]}
                scale={gemScale}
                impact={impact}
            />

            {slashes.map((s, i) => (
                <SlashView
                    key={`slash-${i}`}
                    cfg={s.cfg}
                    theta={s.theta}
                    fast={s.fast}
                    reveal={s.reveal}
                    pal={pal}
                    tex={tex}
                    glow={glow}
                />
            ))}

            {/* efek saat tebasan mengenai gem: goresan kilat + gelombang kejut */}
            {slashes.map((s, i) => {
                const accent = s.cfg.tone === "a" ? pal.a : pal.b;
                const ringT = clamp01(s.dt / 30);
                const markT = clamp01(s.dt / 22);
                const grow = easeOutCubic(s.dt / 5);
                const vis = s.reveal * s.reveal * glow;
                return (
                    <React.Fragment key={`fx-${i}`}>
                        {p.enableWave && s.dt < 30 ? (
                            <Glow
                                tex={tex.ring}
                                color={accent.clone().multiplyScalar(1.8)}
                                opacity={Math.pow(1 - ringT, 2) * 0.7 * vis}
                                scale={[1.6 + 6.5 * easeOutCubic(ringT), 1.6 + 6.5 * easeOutCubic(ringT)]}
                                position={[0, 0, 0.8]}
                                depthTest={false}
                            />
                        ) : null}
                        {s.dt < 22 ? (
                            <Glow
                                tex={tex.streak}
                                color={pal.core.clone().multiplyScalar(2)}
                                opacity={Math.pow(1 - markT, 1.4) * vis}
                                scale={[9.5 * grow, 0.9 * (1 - markT) + 0.08]}
                                position={[0, 0, 0.9]}
                                rotation={screenAngle(s.cfg)}
                                depthTest={false}
                            />
                        ) : null}
                    </React.Fragment>
                );
            })}

            {/* kilau anamorphic horizontal tipis, menguat saat impact */}
            <Glow
                tex={tex.streak}
                color={pal.a.clone().multiplyScalar(1.4)}
                opacity={(0.1 + 0.45 * Math.min(1, impact)) * introGlow * glow}
                scale={[11, 1.1]}
                position={[0, 0, 0.5]}
                depthTest={false}
            />
        </>
    );
};

// ============================================================================
// OVERLAY 2D: grain film (anti-banding, terasa "analog mahal")
// ============================================================================
const NOISE_SVG = encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='256' height='256'>" +
    "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/>" +
    "<feColorMatrix values='1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1'/></filter>" +
    "<rect width='100%' height='100%' filter='url(#n)'/></svg>",
);

const Grain: React.FC<{ frame: number; opacity: number }> = ({
    frame,
    opacity,
}) => {
    const ox = Math.floor(random(`gx${frame}`) * 256);
    const oy = Math.floor(random(`gy${frame}`) * 256);
    return (
        <AbsoluteFill
            style={{
                backgroundImage: `url("data:image/svg+xml,${NOISE_SVG}")`,
                backgroundSize: "256px 256px",
                backgroundPosition: `${ox}px ${oy}px`,
                mixBlendMode: "overlay",
                opacity,
                pointerEvents: "none",
            }}
        />
    );
};

// ============================================================================
// KOMPOSISI UTAMA
// ============================================================================
export const GemSlashVideo: React.FC<GemSlashProps> = (props) => {
    const frame = useCurrentFrame();
    const { fps, durationInFrames, width, height } = useVideoConfig();

    // Kalkulasi frame benturan tebasan berdasarkan pergerakan orbit aktual
    const slashHits = useMemo(
        () => getSlashHits(props.slashSpeedRatio, durationInFrames),
        [props.slashSpeedRatio, durationInFrames],
    );

    const fade = interpolate(
        frame,
        [0, 20, durationInFrames - 30, durationInFrames],
        [1, 0, 0, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );

    return (
        <AbsoluteFill
            style={{
                backgroundColor: props.transparentBg ? "transparent" : props.bgColor,
            }}
        >
            <ThreeCanvas
                width={width}
                height={height}
                camera={{ fov: 34, near: 0.1, far: 80, position: [0, 0, 11] }}
            >
                <GemScene frame={frame} fps={fps} duration={durationInFrames} p={props} />
            </ThreeCanvas>
            {props.grainOpacity > 0 && <Grain frame={frame} opacity={props.grainOpacity} />}
            {props.enableFade && (
                <AbsoluteFill
                    style={{
                        backgroundColor: props.bgColor,
                        opacity: fade,
                        pointerEvents: "none",
                    }}
                />
            )}

            {/* Sound FX: desingan whoosh saat gem masuk & keluar */}
            {props.enableAudio && props.enableGemIntroWhoosh && props.whooshVolume > 0 && (
                <Sequence
                    from={Math.max(0, props.gemIntroFrame + props.audioTimingOffset)}
                    durationInFrames={60}
                    layout="none"
                >
                    <Audio
                        src={staticFile("slash-whoosh.wav")}
                        volume={props.whooshVolume * 0.9}
                    />
                </Sequence>
            )}
            {props.enableAudio &&
                props.enableGemExit &&
                props.enableGemOutroWhoosh &&
                props.whooshVolume > 0 && (
                    <Sequence
                        from={Math.max(
                            0,
                            durationInFrames - props.gemExitFramesBeforeEnd + props.audioTimingOffset,
                        )}
                        durationInFrames={60}
                        layout="none"
                    >
                        <Audio
                            src={staticFile("slash-whoosh.wav")}
                            volume={props.whooshVolume * 0.9}
                        />
                    </Sequence>
                )}

            {/* Sound FX: sinkron otomatis dengan pergerakan tebasan dan benturan kristal */}
            {props.enableAudio &&
                slashHits.map((h, i) => {
                    const hitStart = Math.max(0, h.frame + props.audioTimingOffset);
                    const whooshStart = Math.max(
                        0,
                        h.frame - props.whooshLeadFrames + props.audioTimingOffset,
                    );
                    const hitSound = `crystal-hit-${(h.slashIndex % 3) + 1}.wav`;
                    return (
                        <React.Fragment key={`sfx-${i}`}>
                            {props.whooshVolume > 0 && (
                                <Sequence from={whooshStart} durationInFrames={60} layout="none">
                                    <Audio
                                        src={staticFile("slash-whoosh.wav")}
                                        volume={props.whooshVolume}
                                    />
                                </Sequence>
                            )}
                            {props.hitVolume > 0 && (
                                <Sequence from={hitStart} durationInFrames={120} layout="none">
                                    <Audio
                                        src={staticFile(hitSound)}
                                        volume={props.hitVolume}
                                    />
                                </Sequence>
                            )}
                        </React.Fragment>
                    );
                })}
        </AbsoluteFill>
    );
};