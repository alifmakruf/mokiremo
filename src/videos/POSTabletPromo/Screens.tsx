import React from "react";
import {interpolate, random} from "remotion";
import {pulse, rupiah, seg, sprT, typed} from "./helpers";
import {theme} from "./theme";
import {SCREEN_START, TAP} from "./timeline";

const U = theme.app;
type P = {t: number; fps: number};

// ---------------------------------------------------------------- primitives
const Abs: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, style, children}) => (
  <div style={{position: "absolute", left: x, top: y, width: w, height: h, ...style}}>{children}</div>
);

const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, r = 28, style, children}) => (
  <Abs x={x} y={y} w={w} h={h} style={{background: U.card, border: `1.5px solid ${U.border}`, borderRadius: r, ...style}}>
    {children}
  </Abs>
);

const ICONS: Record<string, string> = {
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  lock: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2",
  eyeoff: "M3 3l18 18 M10.6 6.1A10 10 0 0 1 12 6c6 0 9 6 9 6a15 15 0 0 1-3 3.6 M6.6 7.7C4 9.4 3 12 3 12s3 6 9 6a9.7 9.7 0 0 0 3.4-.6",
  cart: "M3 4h2l2.4 10.4a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.5L20 8H6 M9 20.5v.01 M17 20.5v.01",
  trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6",
  back: "M19 12H5 M12 19l-7-7 7-7",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16 M21 21l-4.3-4.3",
  pencil: "M4 20l4-1 11-11-3-3L5 16z M14 6l3 3",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  history: "M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 7v5l4 2",
  stok: "M3 9l9-6 9 6v12H3z M7 21v-8h10v8 M7 16h10",
  cust: "M5 3h13v18H5z M9 3v18 M12 9a2 2 0 1 0 0-.01 M12 14h3",
  note: "M6 3h12v18H6z M10 8h4 M3 7h3 M3 12h3 M3 17h3",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M19.1 4.9L17 7 M7 17l-2.1 2.1",
  logout: "M9 21H5V3h4 M16 17l5-5-5-5 M21 12H9",
  chevron: "M9 6l6 6-6 6",
  store: "M4 9l1-5h14l1 5 M4 9v11h16V9 M9 20v-6h6v6",
  scan: "M4 8V5h3 M17 5h3v3 M20 16v3h-3 M7 19H4v-3 M8 9v6 M12 9v6 M16 9v6",
  bin: "M7 4v6 M11 4h2v6h-2z M7 14h2v6H7z M13 14v6 M17 14v6",
  ab: "M4 17l4-10 4 10 M5.5 14h5 M15 12a3 3 0 1 0 0 5 M18 8v9",
  check: "M5 13l4 4L19 7",
  brick: "M3 5h18v14H3z M3 12h18 M9 5v7 M15 12v7",
  box: "M12 3l9 5v8l-9 5-9-5V8z M3 8l9 5 9-5 M12 13v8",
  sofa: "M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3 M3 12a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3z",
};
const Ic: React.FC<{n: keyof typeof ICONS | string; size?: number; color?: string; sw?: number}> = ({n, size = 24, color = U.dark, sw = 1.8}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{flexShrink: 0}}>
    <path d={ICONS[n]} />
  </svg>
);

const Press = (t: number, at: number) =>
  interpolate(t, [at - 0.1, at, at + 0.22], [0, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

/** Campur warna hex ke putih (ganti CSS filter brightness agar render stabil). */
const lighten = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * amt));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

const TealBtn: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  press?: number;
  glow?: number;
  size?: number;
  r?: number;
  lines?: boolean;
}> = ({x, y, w, h, label, press = 0, glow = 0, size = 28, r = 28, lines}) => (
  <Abs
    x={x}
    y={y}
    w={w}
    h={h}
    style={{
      background: lighten(U.teal, 0.12 * press),
      borderRadius: r,
      display: "flex",
      flexDirection: "column", // label 2 baris menumpuk, bukan berdampingan
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      fontWeight: 600,
      fontSize: size,
      letterSpacing: 1.2,
      color: "#06302B",
      lineHeight: 1.18,
      whiteSpace: "nowrap",
      overflow: "hidden",
      boxSizing: "border-box",
      padding: "0 14px",
      transform: `scale(${1 - 0.045 * press})`,
      boxShadow: `0 12px ${24 + glow * 24}px rgba(34,174,198,${0.22 + glow * 0.3})`,
    }}
  >
    {lines ? label.split("\n").map((l, i) => <div key={i}>{l}</div>) : label}
  </Abs>
);

const OutBtn: React.FC<{x: number; y: number; w: number; h: number; label: string; size?: number; r?: number; faint?: boolean}> = ({x, y, w, h, label, size = 28, r = 40, faint}) => (
  <Abs
    x={x}
    y={y}
    w={w}
    h={h}
    style={{
      background: faint ? U.soft : "#fff",
      border: `1.5px solid ${U.border}`,
      borderRadius: r,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: size,
      letterSpacing: 1.2,
      whiteSpace: "nowrap",
      color: faint ? U.mute : U.dark,
      fontWeight: 500,
    }}
  >
    {label}
  </Abs>
);

const Header: React.FC<{title: string; w?: number}> = ({title, w = 1316}) => (
  <Card x={25} y={25} w={w} h={85} r={26} style={{display: "flex", alignItems: "center", gap: 26, paddingLeft: 28}}>
    <Ic n="back" size={36} color={U.ink} sw={2} />
    <span style={{fontSize: 30, fontWeight: 700, letterSpacing: 2, color: U.ink}}>{title}</span>
  </Card>
);

const IsoCube: React.FC<{size: number; dim?: boolean}> = ({size, dim}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{opacity: dim ? 0.78 : 1}}>
    <polygon points="50,8 90,28 50,48 10,28" fill={dim ? "#8AA590" : "#79D29A"} stroke="#CBC5A8" strokeWidth="2.4" strokeLinejoin="round" />
    <polygon points="10,28 50,48 50,92 10,70" fill={dim ? "#6E8A74" : "#2C9A50"} stroke="#CBC5A8" strokeWidth="2.4" strokeLinejoin="round" />
    <polygon points="50,48 90,28 90,70 50,92" fill={dim ? "#5C7662" : "#1E7A3A"} stroke="#CBC5A8" strokeWidth="2.4" strokeLinejoin="round" />
  </svg>
);

const CssCube: React.FC<{size: number; t: number}> = ({size, t}) => {
  const h = size / 2;
  const face = (tf: string, bg: string): React.CSSProperties => ({
    position: "absolute",
    width: size,
    height: size,
    transform: tf,
    background: bg,
    border: "3px solid #CBC5A8",
    opacity: 0.92,
  });
  return (
    <div style={{width: size, height: size, perspective: 900}}>
      <div style={{position: "relative", width: size, height: size, transformStyle: "preserve-3d", transform: `rotateX(-22deg) rotateY(${t * 26}deg)`}}>
        <div style={face(`translateZ(${h}px)`, "linear-gradient(135deg,#4FBF76,#1F8A41)")} />
        <div style={face(`rotateY(180deg) translateZ(${h}px)`, "linear-gradient(135deg,#3FAE66,#17722F)")} />
        <div style={face(`rotateY(90deg) translateZ(${h}px)`, "linear-gradient(135deg,#2D9B54,#146628)")} />
        <div style={face(`rotateY(-90deg) translateZ(${h}px)`, "linear-gradient(135deg,#46B96F,#1A7C37)")} />
        <div style={face(`rotateX(90deg) translateZ(${h}px)`, "linear-gradient(135deg,#9BE0B2,#5CC47F)")} />
        <div style={face(`rotateX(-90deg) translateZ(${h}px)`, "linear-gradient(135deg,#1C6E32,#0F4D21)")} />
      </div>
    </div>
  );
};

const Stepper: React.FC<{x: number; y: number; value: number; pop?: number; press?: number; dim?: boolean}> = ({x, y, value, pop = 0, press = 0, dim}) => (
  <Abs x={x} y={y} w={186} h={55} style={{display: "flex", alignItems: "center", background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: 16}}>
    <div style={{width: 55, height: 55, display: "flex", alignItems: "center", justifyContent: "center"}}>
      <Ic n="minus" size={26} color={U.mute} />
    </div>
    <div style={{flex: 1, textAlign: "center", fontSize: 32, color: U.ink, transform: `scale(${1 + 0.35 * pop})`, fontWeight: 500}}>{value}</div>
    <div
      style={{
        width: 55,
        height: 55,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: U.teal,
        borderRadius: 16,
        opacity: dim ? 0.7 : 1,
        transform: `scale(${1 - 0.14 * press})`,
      }}
    >
      <Ic n="plus" size={28} color={U.dark} sw={2.4} />
    </div>
  </Abs>
);

const Badge: React.FC<{label: string; x: number; y: number; w: number; h?: number; bg?: string; color?: string; size?: number}> = ({label, x, y, w, h = 32, bg = U.yellow, color = "#3B2F00", size = 20}) => (
  <Abs x={x} y={y} w={w} h={h} style={{background: bg, color, borderRadius: h / 2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size, fontWeight: 500}}>
    {label}
  </Abs>
);

const SearchBar: React.FC<{x: number; y: number; w: number; h: number; focus?: number}> = ({x, y, w, h, focus = 0}) => (
  <Abs x={x} y={y} w={w} h={h} style={{border: `${2 + focus}px solid ${focus > 0.3 ? U.teal : "#D5DBD9"}`, borderRadius: h / 2.6, background: U.soft, display: "flex", alignItems: "center", gap: 14, paddingLeft: 20, boxSizing: "border-box"}}>
    <Ic n="search" size={28} color={U.mute} />
    <span style={{fontSize: 26, color: U.mute}}>Meja Belajar</span>
  </Abs>
);

const Bottom: React.FC<{x: number; y: number; w: number; h: number; units: number; total: number; press?: number; glow?: number; wide?: boolean}> = ({x, y, w, h, units, total, press = 0, glow = 0, wide}) => {
  const btnW = wide ? 340 : 222;
  const draftW = 136;
  const btnX = w - 28 - btnW;
  const draftX = btnX - 14 - draftW;
  return (
    <Card x={x} y={y} w={w} h={h} r={30}>
      <Abs x={30} y={30} style={{fontSize: 24, color: U.ink, letterSpacing: 1, whiteSpace: "nowrap"}}>Total Pesanan</Abs>
      <Abs x={30} y={68} style={{display: "flex", alignItems: "baseline", gap: 14, whiteSpace: "nowrap"}}>
        <span style={{fontSize: 56, fontWeight: 700, color: U.dark, lineHeight: 1.1}}>{rupiah(total)}</span>
        <span style={{fontSize: 24, fontWeight: 400, color: U.mute}}>{units} Unit</span>
      </Abs>
      <OutBtn x={draftX} y={(h - 78) / 2} w={draftW} h={78} label="Draft" size={24} r={20} faint />
      <TealBtn x={btnX} y={(h - 78) / 2} w={btnW} h={78} label={wide ? "Lanjut Ke Pembayaran" : "Lanjut Ke\nPembayaran"} lines={!wide} size={24} r={20} press={press} glow={glow} />
    </Card>
  );
};

const Row: React.FC<{
  y: number;
  name: string;
  variant: string;
  qty: number;
  price: number;
  appear: number;
  stepper?: boolean;
  press?: number;
  pop?: number;
  del?: boolean;
  x?: number;
  w?: number;
}> = ({y, name, variant, qty, price, appear, stepper, press, pop, del, x = 44, w = 858}) => (
  <Abs
    x={x}
    y={y}
    w={w}
    h={134}
    style={{
      background: "#fff",
      border: `1.5px solid ${U.border}`,
      borderRadius: 22,
      opacity: appear,
      transform: `translateX(${(1 - appear) * 60}px) scale(${0.96 + appear * 0.04})`,
    }}
  >
    <Abs x={14} y={16} w={100} h={100} style={{background: "#F4F4F4", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center"}}>
      <IsoCube size={84} />
    </Abs>
    <Abs x={132} y={22} style={{fontSize: 25, fontWeight: 600, color: U.ink}}>{name}</Abs>
    <Abs x={132} y={56} style={{fontSize: 19, color: U.mute}}>{variant}</Abs>
    <Abs x={132} y={84} style={{fontSize: 19, color: U.mute}}>Rp100.000 / Unit</Abs>
    <Abs x={132} y={110} style={{fontSize: 14, color: U.dark}}>Kode : 1234567</Abs>
    {stepper && <Stepper x={w - (del ? 470 : 330)} y={38} value={qty} press={press} pop={pop} />}
    <Abs x={w - (del ? 250 : 190)} y={30} w={130} style={{textAlign: "right", fontSize: 25, fontWeight: 700, color: U.ink}}>{rupiah(price)}</Abs>
    <Abs x={w - (del ? 250 : 190)} y={70} w={130} style={{textAlign: "right", fontSize: 19, color: U.mute}}>{qty} Unit</Abs>
    {del && (
      <Abs x={w - 82} y={0} w={82} h={134} style={{display: "flex", alignItems: "center", justifyContent: "center", background: "#FBFBFB", borderRadius: "0 22px 22px 0"}}>
        <Ic n="trash" size={34} color={U.red} />
      </Abs>
    )}
  </Abs>
);

// ---------------------------------------------------------------- 1. LOGIN
export const LoginScreen: React.FC<P> = ({t, fps}) => {
  const b = 9.2;
  const a = (d: number) => sprT(t, fps, b + d, theme.spring.soft);
  const email = typed("example@gmail.com", t, 10.7, 14);
  const pwd = typed("password", t, 12.0, 9);
  const press = Press(t, TAP.login);
  const glow = pulse(t, 13.0, 0.9);
  return (
    <div style={{position: "absolute", inset: 0, background: U.bg}}>
      <Card x={88} y={88} w={505} h={720} r={48} style={{opacity: a(0), transform: `translateX(${(1 - a(0)) * -50}px)`}}>
        <Abs x={30} y={160} w={445} h={340} style={{background: "radial-gradient(closest-side, #D3F0DD 0%, rgba(215,241,224,0) 100%)"}} />
        <Abs x={142} y={235} style={{transform: `translateY(${Math.sin(t * 1.6) * 8}px)`}}>
          <CssCube size={220} t={t} />
        </Abs>
      </Card>
      <Card x={652} y={88} w={626} h={720} r={48} style={{opacity: a(0.1), transform: `translateX(${(1 - a(0.1)) * 50}px)`}}>
        <Abs x={0} y={68} w={626} style={{textAlign: "center", fontSize: 50, letterSpacing: 7, fontWeight: 500, color: U.ink}}>Login</Abs>
        <Abs x={38} y={157} style={{fontSize: 23, color: U.mute, letterSpacing: 2, opacity: a(0.25)}}>Email atau Username</Abs>
        <Abs x={38} y={205} w={550} h={62} style={{border: "2px solid #D5DBD9", background: U.soft, borderRadius: 20, display: "flex", alignItems: "center", gap: 16, paddingLeft: 20, boxSizing: "border-box", opacity: a(0.3)}}>
          <Ic n="user" size={26} color={U.mute} />
          <span style={{fontSize: 26, color: email ? U.dark : "#9CA3AF"}}>{email || "example@gmail.com"}</span>
        </Abs>
        <Abs x={38} y={290} style={{fontSize: 23, color: U.mute, letterSpacing: 2, opacity: a(0.35)}}>Password</Abs>
        <Abs x={38} y={327} w={550} h={63} style={{border: "2px solid #D5DBD9", background: U.soft, borderRadius: 20, display: "flex", alignItems: "center", gap: 16, paddingLeft: 20, paddingRight: 20, boxSizing: "border-box", opacity: a(0.4)}}>
          <Ic n="lock" size={26} color={U.mute} />
          <span style={{fontSize: 26, color: pwd ? U.dark : "#9CA3AF", flex: 1, letterSpacing: pwd ? 3 : 0}}>{pwd ? "•".repeat(pwd.length) : "password"}</span>
          <Ic n="eyeoff" size={26} color={U.mute} />
        </Abs>
        <TealBtn x={38} y={415} w={550} h={79} label="Login" press={press} glow={glow} size={30} r={30} />
        <Abs x={0} y={513} w={626} style={{textAlign: "center", fontSize: 20, color: U.mute, letterSpacing: 2}}>Atau</Abs>
        <OutBtn x={38} y={556} w={550} h={79} label="Google" size={30} r={30} />
      </Card>
    </div>
  );
};

// ---------------------------------------------------------------- 2. DASHBOARD
export const DashboardScreen: React.FC<P> = ({t, fps}) => {
  const st = SCREEN_START[1];
  const a = (d: number, c = theme.spring.soft) => sprT(t, fps, st + 0.25 + d, c);
  const c1 = Math.round(3 * seg(t, st + 0.7, st + 1.4));
  const c2 = Math.round(3 * seg(t, st + 0.9, st + 1.6));
  const c3 = Math.round(113 * seg(t, st + 1.1, st + 2.0));
  const h1 = pulse(t, 15.2, 0.55);
  const h2 = pulse(t, 15.9, 0.55);
  const press = Press(t, TAP.dash);
  const glow = pulse(t, 16.6, 0.8);
  const hi = (v: number): React.CSSProperties => ({boxShadow: `0 0 0 ${3 * v}px rgba(34,174,198,${0.5 * v}), 0 18px 40px rgba(34,174,198,${0.18 * v})`});
  const menu: [string, string][] = [["history", "Riwayat"], ["stok", "Stok"], ["cust", "Customers"], ["note", "Notebook"], ["gear", "Pengaturan"]];
  return (
    <div style={{position: "absolute", inset: 0, background: U.bg}}>
      <Abs x={28} y={30} style={{display: "flex", alignItems: "center", gap: 16, opacity: a(0)}}>
        <div style={{width: 56, height: 56, borderRadius: "50%", border: `2.5px solid ${U.dark}`, display: "flex", alignItems: "center", justifyContent: "center"}}>
          <Ic n="user" size={30} />
        </div>
        <span style={{fontSize: 26, color: U.mute}}>kai cenat</span>
      </Abs>
      <Abs x={1296} y={34} style={{opacity: a(0)}}><Ic n="logout" size={42} color="#F26B6B" /></Abs>

      <Card x={30} y={120} w={386} h={302} style={{opacity: a(0.05), transform: `translateY(${(1 - a(0.05)) * 40}px)`, ...hi(h1)}}>
        <Abs x={24} y={32} style={{fontSize: 42, fontWeight: 700, color: "#0A4A52", lineHeight: 1.18}}>Transaksi<br />Sukses</Abs>
        <Abs x={0} y={110} w={362} style={{textAlign: "right", color: U.ink}}>
          <span style={{fontSize: 148, fontWeight: 800, lineHeight: 1}}>{c1}</span>
          <span style={{fontSize: 48, fontWeight: 700}}>/4</span>
        </Abs>
      </Card>
      <Card x={437} y={120} w={387} h={302} style={{opacity: a(0.12), transform: `translateY(${(1 - a(0.12)) * 40}px)`, background: U.soft, ...hi(h2)}}>
        <Abs x={24} y={30} style={{fontSize: 36, color: U.mute, lineHeight: 1.2}}>Target<br />Mingguan</Abs>
        <Abs x={0} y={130} w={387} style={{textAlign: "center", color: U.ink}}>
          <span style={{fontSize: 96, fontWeight: 500}}>{c2}</span>
          <span style={{fontSize: 48, fontWeight: 500}}>/10</span>
        </Abs>
      </Card>
      <Card x={30} y={447} w={794} h={124} style={{opacity: a(0.19), transform: `translateY(${(1 - a(0.19)) * 40}px)`, background: U.soft}}>
        <Abs x={24} y={28} style={{fontSize: 28, color: U.mute, lineHeight: 1.25}}>Total<br />Pendapatan</Abs>
        <Abs x={0} y={22} w={770} style={{textAlign: "right", color: U.ink}}>
          <span style={{fontSize: 78, fontWeight: 500}}>{c3}</span>
          <span style={{fontSize: 34, fontWeight: 500}}>jt</span>
        </Abs>
      </Card>
      <Abs x={32} y={596} style={{fontSize: 30, fontWeight: 700, color: U.dark, opacity: a(0.25)}}>Transaksi Terakhir</Abs>
      <Card x={30} y={645} w={794} h={164} style={{opacity: a(0.3), transform: `translateY(${(1 - a(0.3)) * 40}px)`}}>
        <Abs x={26} y={30} style={{fontSize: 34, color: U.ink}}>Panjar Granowo</Abs>
        <Abs x={26} y={78} style={{fontSize: 21, color: U.mute}}>62+ 957-0633-6657</Abs>
        <Abs x={0} y={28} w={740} style={{textAlign: "right", fontSize: 34, color: U.dark}}>Rp1.500.000</Abs>
        <Abs x={530} y={104} style={{display: "flex", gap: 22}}><Ic n="brick" size={36} color="#9AA3AF" /><Ic n="box" size={36} color="#9AA3AF" /><Ic n="sofa" size={36} color="#9AA3AF" /></Abs>
        <Abs x={756} y={104}><Ic n="chevron" size={30} color={U.mute} /></Abs>
      </Card>

      <Card x={854} y={120} w={482} h={365} r={24} style={{opacity: a(0.1), transform: `translateX(${(1 - a(0.1)) * 50}px)`}}>
        {menu.map(([ic, lb], i) => {
          const s = a(0.2 + i * 0.07, theme.spring.snappy);
          return (
            <Abs key={lb} x={26} y={30 + i * 66} style={{display: "flex", alignItems: "center", gap: 22, opacity: s, transform: `translateX(${(1 - s) * 30}px)`}}>
              <Ic n={ic} size={42} color={U.dark} />
              <span style={{fontSize: 26, color: U.mute}}>{lb}</span>
            </Abs>
          );
        })}
      </Card>
      <div style={{opacity: a(0.45, theme.spring.bouncy), transform: `scale(${0.9 + a(0.45, theme.spring.bouncy) * 0.1})`}}>
        <TealBtn x={854} y={505} w={482} h={86} label="Buat Pesanan Baru" press={press} glow={glow} size={30} r={36} />
      </div>
      <Abs x={854} y={607} w={482} style={{textAlign: "center", fontSize: 21, color: U.mute, letterSpacing: 2}}>Atau</Abs>
      <OutBtn x={854} y={644} w={482} h={66} label="Lanjutkan Pesanan sebelumnya" size={22} r={33} />
    </div>
  );
};

// ---------------------------------------------------------------- 3. PESANAN BARU
export const OrderScreen: React.FC<P> = ({t, fps}) => {
  const st = SCREEN_START[2];
  const a = (d: number, c = theme.spring.soft) => sprT(t, fps, st + 0.25 + d, c);
  const name = typed("ranjar granowo", t, 18.35, 11);
  const phone = typed("857-0633-6657", t, 19.1, 12);
  const item = sprT(t, fps, 19.5, theme.spring.bouncy);
  const hasItem = seg(t, 19.5, 19.8);
  const press = Press(t, TAP.order);
  const glow = pulse(t, 20.3, 0.7);
  return (
    <div style={{position: "absolute", inset: 0, background: U.bg}}>
      <Header title="Pesanan Baru" />
      <Card x={25} y={137} w={895} h={236} r={26} style={{opacity: a(0), transform: `translateY(${(1 - a(0)) * 30}px)`}}>
        <Abs x={29} y={20} w={64} h={65} style={{background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center"}}>
          <Ic n="user" size={34} color={U.ink} />
        </Abs>
        <Abs x={109} y={14} style={{fontSize: 28, fontWeight: 700, color: U.ink, letterSpacing: 2}}>Data Customer</Abs>
        <Badge label="Baru" x={109} y={52} w={72} h={30} />
        <Abs x={28} y={104} style={{fontSize: 21, color: U.mute, letterSpacing: 2}}>NAMA CUSTOMER</Abs>
        <Abs x={447} y={104} style={{fontSize: 21, color: U.mute, letterSpacing: 2}}>NO. TELEPON/WA</Abs>
        <Abs x={28} y={136} w={350} h={64} style={{background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: 14, display: "flex", alignItems: "center", paddingLeft: 20, fontSize: 25, color: U.ink, boxSizing: "border-box"}}>
          {name}
          {t > 18.3 && t < 19.4 && <span style={{width: 2, height: 30, background: U.teal, marginLeft: 3, opacity: Math.round(t * 3) % 2}} />}
        </Abs>
        <Abs x={397} y={136} w={101} h={64} style={{background: U.teal, borderRadius: "14px 0 0 14px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: U.dark}}>ID</Abs>
        <Abs x={517} y={136} w={350} h={64} style={{background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: "0 14px 14px 0", display: "flex", alignItems: "center", paddingLeft: 20, fontSize: 25, color: U.ink, boxSizing: "border-box"}}>
          {phone ? `+62   ${phone}` : <span style={{color: "#9CA3AF"}}>+62</span>}
        </Abs>
      </Card>
      <Card x={25} y={395} w={895} h={475} r={26} style={{opacity: a(0.1), transform: `translateY(${(1 - a(0.1)) * 30}px)`}}>
        <Abs x={19} y={18} style={{fontSize: 30, fontWeight: 700, color: U.ink, letterSpacing: 2}}>Daftar Barang</Abs>
        <Abs x={19} y={63} w={858} h={72} style={{border: `2.5px dotted ${U.teal}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 25, fontWeight: 600, color: U.dark, transform: `scale(${1 - 0.03 * press})`, boxShadow: `0 0 ${30 * glow}px rgba(34,174,198,${0.45 * glow})`, background: `rgba(34,174,198,${0.12 * glow})`}}>
          <Ic n="cart" size={34} />
          Tambah Barang
        </Abs>
        <Row x={19} y={152} name="Meja Belajar" variant="Meja Belajar Lipat Hitam" qty={2} price={200000} appear={item} stepper del pop={0} />
        <Abs x={19} y={298} w={858} style={{textAlign: "center", fontSize: 22, color: "#9CA3AF", opacity: 1 - hasItem}}>Belum ada barang</Abs>
      </Card>
      <Card x={946} y={137} w={395} h={733} r={26} style={{opacity: a(0.15), transform: `translateX(${(1 - a(0.15)) * 40}px)`}}>
        <Abs x={24} y={26} style={{fontSize: 24, color: U.ink, letterSpacing: 1, whiteSpace: "nowrap"}}>Total Pesanan</Abs>
        <Abs x={24} y={70} style={{fontSize: 48, fontWeight: 700, color: U.dark, whiteSpace: "nowrap", lineHeight: 1.1}}>{rupiah(200000 * hasItem)}</Abs>
        <Abs x={24} y={134} style={{fontSize: 24, color: U.mute, whiteSpace: "nowrap"}}>{Math.round(2 * hasItem)} Unit</Abs>
        <div style={{position: "absolute", left: 24, right: 24, top: 190, height: 1.5, background: U.border}} />
        <OutBtn x={24} y={633} w={120} h={78} label="Draft" size={24} r={20} faint />
        <TealBtn x={158} y={633} w={213} h={78} label={"Lanjut Ke\nPembayaran"} lines size={24} r={20} />
      </Card>
    </div>
  );
};

// ---------------------------------------------------------------- 4. CARI BARANG
export const SearchScreen: React.FC<P> = ({t, fps}) => {
  const st = SCREEN_START[3];
  const a = (d: number, c = theme.spring.soft) => sprT(t, fps, st + 0.25 + d, c);
  const press = Press(t, TAP.search);
  const focus = pulse(t, 22.3, 0.6);
  const chips = ["Semua", "Meja", "Lemari", "Kasur", "Kursi"];
  const cards = [
    {x: 415, n: "Meja Belajar", p: "Rp100.000", tp: "3 Tipe", sel: true},
    {x: 721, n: "Meja Dapur", p: "Rp500.000", tp: "4 Tipe", sel: false},
    {x: 1027, n: "Meja Dapur", p: "Rp500.000", tp: "4 Tipe", sel: false},
  ];
  return (
    <div style={{position: "absolute", inset: 0, background: U.bg}}>
      <Header title="Pesanan Baru" />
      <Card x={30} y={122} w={336} h={748} r={26} style={{opacity: a(0), transform: `translateX(${(1 - a(0)) * -50}px)`}}>
        <Abs x={23} y={22} style={{fontSize: 28, fontWeight: 700, color: U.ink, letterSpacing: 2}}>Nama Barang</Abs>
        <SearchBar x={23} y={72} w={289} h={66} focus={focus} />
        {["scan", "bin", "ab"].map((ic, i) => {
          const s = a(0.15 + i * 0.07, theme.spring.pop);
          return (
            <Abs key={ic} x={23 + i * 83} y={158} w={66} h={66} style={{border: `1.5px solid ${U.border}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, opacity: s}}>
              <Ic n={ic} size={32} color={U.mute} />
            </Abs>
          );
        })}
        <Abs x={23} y={245} w={289} style={{display: "flex", flexWrap: "wrap", gap: 12}}>
          {chips.map((c, i) => {
            const s = a(0.3 + i * 0.05, theme.spring.snappy);
            return (
              <div key={c} style={{padding: "0 26px", height: 52, borderRadius: 26, display: "flex", alignItems: "center", fontSize: 24, background: i === 0 ? U.teal : "#fff", color: i === 0 ? U.dark : U.mute, border: `1.5px solid ${i === 0 ? U.teal : U.border}`, opacity: s, transform: `translateY(${(1 - s) * 16}px)`}}>
                {c}
              </div>
            );
          })}
        </Abs>
      </Card>
      <Card x={391} y={122} w={945} h={582} r={26}>
        {cards.map((c, i) => {
          const s = a(0.2 + i * 0.12, theme.spring.bouncy);
          return (
            <Abs key={i} x={c.x - 391} y={23} w={285} h={456} style={{background: "#fff", border: `1.5px solid ${U.border}`, borderRadius: 24, opacity: Math.min(1, s * 1.3), transform: `translateY(${(1 - s) * 70}px) scale(${0.92 + s * 0.08})`}}>
              <Abs x={16} y={16} w={253} h={236} style={{background: "#F4F4F4", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center"}}>
                <IsoCube size={190} dim={c.sel} />
              </Abs>
              <Abs x={18} y={278} style={{fontSize: 27, fontWeight: 700, color: U.ink, letterSpacing: 1}}>{c.n}</Abs>
              <Abs x={18} y={322} style={{fontSize: 17, color: U.mute}}>Mulai Dari</Abs>
              <Abs x={140} y={316} w={127} style={{textAlign: "right", fontSize: 22, fontWeight: 700, color: U.dark}}>{c.p}</Abs>
              <Abs x={18} y={356} style={{fontSize: 17, color: U.mute}}>{c.tp}</Abs>
              <Abs x={150} y={356} w={117} style={{textAlign: "right", fontSize: 17, color: U.mute}}>Stok 10</Abs>
              {c.sel ? (
                <>
                  <Badge label="1 Terpilih" x={18} y={408} w={104} h={34} bg={U.teal} color={U.dark} size={18} />
                  <Abs x={211} y={400} w={56} h={50} style={{background: U.teal, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.14 * press})`, boxShadow: `0 0 ${24 * pulse(t, 23.5, 0.7)}px rgba(34,174,198,0.6)`}}>
                    <Ic n="pencil" size={28} color={U.dark} sw={2.2} />
                  </Abs>
                </>
              ) : (
                <Abs x={211} y={400} w={56} h={50} style={{background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center"}}>
                  <Ic n="plus" size={28} color={U.dark} sw={2.2} />
                </Abs>
              )}
            </Abs>
          );
        })}
      </Card>
      <Bottom x={391} y={725} w={945} h={145} units={2} total={200000} wide />
    </div>
  );
};

// ---------------------------------------------------------------- 5. VARIAN & STOK
export const VariantScreen: React.FC<P> = ({t, fps}) => {
  const st = SCREEN_START[4];
  const a = (d: number, c = theme.spring.soft) => sprT(t, fps, st + 0.25 + d, c);
  const taps = [TAP.plus1, TAP.plus2, TAP.plus3];
  const putih = taps.filter((x) => t >= x).length;
  const lastTap = taps.filter((x) => t >= x).pop() ?? -9;
  const pop = Math.max(0, 1 - (t - lastTap) / 0.3) * (putih > 0 ? 1 : 0);
  const plusPress = Math.max(...taps.map((x) => Press(t, x)));
  const units = 2 + putih;
  const nextPress = Press(t, TAP.next);
  const variants = [
    {y: 125, n: "Lipat Hitam", code: "2461427", stok: 3, q: 2},
    {y: 304, n: "Lipat Putih", code: "", stok: 6, q: putih},
    {y: 482, n: "Hitam Pekat", code: "", stok: 3, q: 0},
  ];
  const tiles: [string, string, string][] = [["Stok di Seluruh Cabang", "stok", "42 Unit"], ["Stok di Toko", "store", "12 Unit"]];
  return (
    <div style={{position: "absolute", inset: 0, background: U.bg}}>
      <Header title="Pesanan Baru" w={1316} />
      <Card x={30} y={122} w={480} h={196} r={26} style={{opacity: a(0), transform: `translateX(${(1 - a(0)) * -50}px)`}}>
        <Abs x={22} y={22} style={{fontSize: 26, color: U.ink, letterSpacing: 2}}>Nama Barang</Abs>
        <SearchBar x={22} y={66} w={436} h={64} />
      </Card>
      <Card x={30} y={338} w={480} h={360} r={26} style={{opacity: a(0.1), transform: `translateX(${(1 - a(0.1)) * -50}px)`}}>
        <Abs x={16} y={16} w={146} h={146} style={{background: "#F4F4F4", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center"}}>
          <IsoCube size={116} dim />
        </Abs>
        <Abs x={178} y={40} style={{fontSize: 34, fontWeight: 700, color: U.ink, letterSpacing: 1}}>Meja Belajar</Abs>
        <Abs x={178} y={92} style={{fontSize: 28, color: U.dark}}>Rp100.000</Abs>
        {tiles.map(([lb, ic, v], i) => (
          <Abs key={lb} x={16 + i * 150} y={196} w={140} h={140} style={{background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: 18, padding: 12, boxSizing: "border-box", overflow: "hidden"}}>
            <div style={{fontSize: 16, color: U.mute, lineHeight: 1.2, height: 58}}>{lb}</div>
            <div style={{display: "flex", alignItems: "center", gap: 6, marginTop: 8, whiteSpace: "nowrap"}}>
              <Ic n={ic} size={24} color={i === 1 ? "#E5A700" : U.dark} />
              <span style={{fontSize: 20, color: U.mute, fontWeight: 600}}>{v}</span>
            </div>
          </Abs>
        ))}
        <Abs x={316} y={196} w={140} h={140} style={{background: U.teal, borderRadius: 18, padding: 12, boxSizing: "border-box", transform: `scale(${1 + 0.07 * pop})`, boxShadow: `0 0 ${26 * pop}px rgba(34,174,198,0.7)`, whiteSpace: "nowrap"}}>
          <div style={{fontSize: 16, color: U.dark, height: 58}}>Terpilih</div>
          <div style={{fontSize: 28, fontWeight: 700, color: U.dark, marginTop: 8}}>{units} Unit</div>
        </Abs>
      </Card>
      <Card x={541} y={107} w={795} h={591} r={26} style={{opacity: a(0.05)}}>
        {variants.map((v, i) => {
          const s = a(0.15 + i * 0.1, theme.spring.snappy);
          const isP = i === 1;
          return (
            <Abs key={v.n} x={19} y={v.y - 107 + 11} w={757} h={158} style={{background: "#fff", border: `1.5px solid ${isP && putih > 0 ? U.teal : U.border}`, borderRadius: 22, opacity: s, transform: `translateX(${(1 - s) * 60}px)`}}>
              <Abs x={22} y={22} style={{fontSize: 33, fontWeight: 700, color: U.ink, letterSpacing: 1}}>{v.n}</Abs>
              <Abs x={22} y={68} style={{fontSize: 33, color: U.dark}}>Rp100.000</Abs>
              <Abs x={22} y={112} style={{fontSize: 18, color: U.mute, whiteSpace: "nowrap"}}>Stok Tersedia {v.stok}{v.code ? ` • Kode ${v.code}` : ""}</Abs>
              <Stepper x={550} y={52} value={v.q} pop={isP ? pop : 0} press={isP ? plusPress : 0} />
            </Abs>
          );
        })}
      </Card>
      <Bottom x={30} y={719} w={1306} h={147} units={units} total={units * 100000} press={nextPress} glow={pulse(t, 27.4, 0.6)} />
    </div>
  );
};

// ---------------------------------------------------------------- 6. KONFIRMASI
export const ConfirmScreen: React.FC<P> = ({t, fps}) => {
  const st = SCREEN_START[5];
  const a = (d: number, c = theme.spring.soft) => sprT(t, fps, st + 0.25 + d, c);
  const total = Math.round(500000 * seg(t, st + 0.9, st + 1.8));
  const press = Press(t, TAP.confirm);
  const glow = pulse(t, 31.0, 0.7);
  const ok = seg(t, 31.4, 31.9);
  const card = sprT(t, fps, 31.45, theme.spring.bouncy);
  const items = [
    {y: 377, v: "Meja Belajar Lipat Hitam", q: 2, p: 200000},
    {y: 555, v: "Meja Belajar Lipat Putih", q: 3, p: 300000},
  ];
  return (
    <div style={{position: "absolute", inset: 0, background: U.bg}}>
      <Header title="Konfirmasi Pesanan" />
      <Card x={25} y={137} w={745} h={126} r={26} style={{opacity: a(0), transform: `translateY(${(1 - a(0)) * 30}px)`}}>
        <Abs x={19} y={19} w={89} h={89} style={{background: U.soft, border: `1.5px solid ${U.border}`, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center"}}><Ic n="user" size={50} color={U.ink} /></Abs>
        <Abs x={127} y={22} style={{fontSize: 31, color: U.ink, letterSpacing: 2}}>Ranjar Granowo</Abs>
        <Abs x={127} y={72} style={{fontSize: 23, color: U.mute, letterSpacing: 1}}>62+ 957-0633-6657</Abs>
      </Card>
      <Abs x={25} y={283} w={365} h={30} style={{border: `1.5px solid ${U.border}`, borderRadius: 15, textAlign: "center", fontSize: 18, color: U.mute, lineHeight: "27px", opacity: a(0.1)}}>1 Produk</Abs>
      <Abs x={405} y={283} w={365} h={30} style={{border: `1.5px solid ${U.border}`, borderRadius: 15, textAlign: "center", fontSize: 18, color: U.mute, lineHeight: "27px", opacity: a(0.1)}}>5 Unit</Abs>
      <Abs x={25} y={328} style={{fontSize: 27, color: U.ink, letterSpacing: 2, opacity: a(0.12)}}>Item Pesanan</Abs>
      {items.map((it, i) => {
        const s = a(0.2 + i * 0.12, theme.spring.bouncy);
        return (
          <Abs key={i} x={25} y={it.y} w={745} h={162} style={{background: "#fff", border: `1.5px solid ${U.border}`, borderRadius: 22, opacity: Math.min(1, s * 1.3), transform: `translateX(${(1 - s) * -60}px)`}}>
            <Abs x={19} y={22} w={118} h={118} style={{background: "#F4F4F4", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center"}}><IsoCube size={98} /></Abs>
            <Abs x={156} y={24} style={{fontSize: 24, fontWeight: 600, color: U.ink}}>Meja Belajar</Abs>
            <Abs x={156} y={58} style={{fontSize: 22, color: U.mute}}>{it.v}</Abs>
            <Abs x={156} y={88} style={{fontSize: 22, color: U.mute}}>{it.q} Unit</Abs>
            <Abs x={156} y={115} style={{fontSize: 22, color: U.mute}}>Rp100.000 / Unit</Abs>
            <Abs x={0} y={30} w={720} style={{textAlign: "right", fontSize: 28, fontWeight: 700, color: U.ink}}>{rupiah(it.p)}</Abs>
          </Abs>
        );
      })}
      <Card x={797} y={137} w={544} h={187} r={26} style={{opacity: a(0.1), transform: `translateX(${(1 - a(0.1)) * 40}px)`}}>
        <Abs x={23} y={22} style={{fontSize: 30, color: U.ink, letterSpacing: 2}}>Rincian Pembayaran</Abs>
        {[["Subtotal Produk", "Rp500.000"], ["Diskon Promo", "0%"], ["Pajak (PPN 11%)", "Rp0"]].map(([l, v], i) => (
          <div key={l} style={{position: "absolute", left: 23, right: 23, top: 68 + i * 37, display: "flex", justifyContent: "space-between", fontSize: 22, color: U.mute}}>
            <span>{l}</span>
            <span>{v}</span>
          </div>
        ))}
      </Card>
      <Card x={797} y={345} w={544} h={525} r={26} style={{opacity: a(0.18), transform: `translateX(${(1 - a(0.18)) * 40}px)`}}>
        <Abs x={23} y={26} style={{fontSize: 24, color: U.ink, letterSpacing: 1}}>Total Tagihan</Abs>
        <Abs x={0} y={26} w={520} style={{textAlign: "right", fontSize: 22, color: U.mute}}>5 Unit</Abs>
        <Abs x={23} y={66} style={{fontSize: 66, fontWeight: 700, color: U.dark}}>{rupiah(total)}</Abs>
        <Abs x={0} y={150} w={520} style={{textAlign: "right", fontSize: 22, color: U.mute, letterSpacing: 2}}>#ODR-21102601</Abs>
        <TealBtn x={23} y={425} w={498} h={78} label="Konfirmasi" size={26} r={20} press={press} glow={glow} />
      </Card>
      {/* sukses: kirim ke kasir */}
      <Abs x={0} y={0} w={1366} h={896} style={{background: `rgba(6,22,24,${0.55 * ok})`, display: ok > 0 ? "flex" : "none", alignItems: "center", justifyContent: "center"}}>
        {Array.from({length: 34}).map((_, i) => {
          const d = Math.max(0, t - 31.45);
          const ang = random(`cf${i}`) * Math.PI * 2;
          const sp = 260 + random(`cs${i}`) * 520;
          const x = Math.cos(ang) * sp * d;
          const y = Math.sin(ang) * sp * d + 520 * d * d;
          const col = [U.teal, "#3DDC97", U.yellow, "#fff"][i % 4];
          return <div key={i} style={{position: "absolute", left: 683 + x, top: 448 + y, width: 14, height: 14 - (i % 3) * 3, background: col, opacity: Math.max(0, 1 - d * 1.2), transform: `rotate(${d * (200 + i * 30)}deg)`}} />;
        })}
        <div style={{width: 560, padding: "44px 30px", borderRadius: 40, background: "#fff", textAlign: "center", transform: `scale(${card})`, opacity: Math.min(1, card * 1.5), boxShadow: "0 30px 80px rgba(0,0,0,0.4)"}}>
          <svg width="120" height="120" viewBox="0 0 120 120" style={{display: "block", margin: "0 auto 18px"}}>
            <circle cx="60" cy="60" r="54" fill="#E6F7FA" stroke={U.teal} strokeWidth="6" />
            <path d="M34 62l17 17 36-38" fill="none" stroke={U.teal} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - seg(t, 31.6, 32.0)} />
          </svg>
          <div style={{fontSize: 38, fontWeight: 700, color: U.dark}}>Pesanan Terkirim ke Kasir</div>
          <div style={{fontSize: 22, color: U.mute, marginTop: 10}}>#ODR-21102601 • Stok otomatis terkunci</div>
        </div>
      </Abs>
    </div>
  );
};
