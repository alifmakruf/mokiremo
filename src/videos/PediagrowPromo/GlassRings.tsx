import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type RingSpec = {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotate: number;
  speed?: number;
  width?: number;
  opacity?: number;
};

/**
 * Cincin cahaya yang mengorbit. `layer="back"` menggambar seluruh cincin,
 * `layer="front"` hanya setengah bawahnya (dipasang di atas objek) sehingga
 * tampak melingkari objek di tengah.
 */
export const GlassRings: React.FC<{
  rings: RingSpec[];
  layer: 'back' | 'front';
  progress?: number;
}> = ({rings, layer, progress = 1}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}
    >
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#8FEBD3" />
          <stop offset="1" stopColor="#7FB5FF" />
        </linearGradient>
        <filter id="ringBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        {rings.map((r) => (
          <clipPath key={r.id} id={`clip-${r.id}-${layer}`}>
            <rect x={-r.rx - 60} y={layer === 'front' ? 0 : -r.ry - 60} width={r.rx * 2 + 120} height={layer === 'front' ? r.ry + 60 : (r.ry + 60) * 2} />
          </clipPath>
        ))}
      </defs>
      {rings.map((r) => {
        const speed = r.speed ?? 0.004;
        const sw = r.width ?? 4;
        const o = (r.opacity ?? 1) * progress * (layer === 'back' ? 0.55 : 1);
        const dash = -(frame * speed);
        return (
          <g
            key={r.id}
            transform={`translate(${r.cx} ${r.cy}) rotate(${r.rotate}) scale(${0.6 + 0.4 * progress})`}
            opacity={o}
          >
            <g clipPath={`url(#clip-${r.id}-${layer})`}>
              <ellipse
                rx={r.rx}
                ry={r.ry}
                fill="none"
                stroke="url(#ringGrad)"
                strokeWidth={sw * 4}
                opacity={0.45}
                filter="url(#ringBlur)"
                pathLength={1}
                strokeDasharray="0.72 0.28"
                strokeDashoffset={dash}
              />
              <ellipse
                rx={r.rx}
                ry={r.ry}
                fill="none"
                stroke="url(#ringGrad)"
                strokeWidth={sw}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="0.72 0.28"
                strokeDashoffset={dash}
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
};
