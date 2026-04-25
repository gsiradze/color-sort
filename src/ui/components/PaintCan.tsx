import { type CSSProperties } from 'react';
import { PAINT_PALETTE, type PaintColor } from '../../game/domain/palette';

export type CanSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface CanDims {
  readonly w: number;
  readonly h: number;
  readonly rim: number;
  readonly base: number;
  readonly labelH: number;
  readonly font: number;
}

const SIZES: Record<CanSize, CanDims> = {
  xs: { w: 44, h: 64, rim: 8, base: 7, labelH: 24, font: 8 },
  sm: { w: 56, h: 80, rim: 10, base: 8, labelH: 30, font: 9 },
  md: { w: 74, h: 108, rim: 12, base: 9, labelH: 38, font: 10 },
  lg: { w: 92, h: 134, rim: 14, base: 10, labelH: 46, font: 11 },
  xl: { w: 110, h: 162, rim: 16, base: 12, labelH: 54, font: 12 },
};

interface PaintCanProps {
  readonly colors?: readonly string[];
  readonly capacity?: number;
  readonly size?: CanSize;
  readonly selected?: boolean;
  readonly empty?: boolean;
  readonly shake?: boolean;
  readonly pulse?: boolean;
  readonly celebrate?: boolean;
  readonly style?: CSSProperties;
  readonly onClick?: () => void;
  readonly ariaLabel?: string;
}

function paintByHex(hexStr: string): PaintColor | undefined {
  return PAINT_PALETTE.find(p => p.hex === hexStr);
}

export function PaintCan({
  colors = [],
  capacity = 4,
  size = 'md',
  selected = false,
  empty = false,
  shake = false,
  pulse = false,
  celebrate = false,
  style = {},
  onClick,
  ariaLabel,
}: PaintCanProps) {
  const S = SIZES[size];
  const isEmpty = empty || colors.length === 0;
  const fillCount = isEmpty ? 0 : colors.length;
  const layerH = (S.h - S.rim - S.base - 8) / capacity;
  const topHex = fillCount > 0 ? colors[colors.length - 1] : undefined;
  const topPaint = topHex ? paintByHex(topHex) : undefined;

  const gradId = `metal-${size}`;
  const rimId = `rim-${size}`;
  const rimDarkId = `rimDark-${size}`;
  const insideId = `inside-${size}`;
  const labelId = `label-${size}`;
  const clipId = `clip-${size}`;

  const animClass = [
    shake ? 'paintcan-shake' : '',
    pulse ? 'paintcan-pulse' : '',
    celebrate ? 'paintcan-celebrate' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const translate = selected ? -12 : 0;

  const inner = (
    <div
      className={`paintcan-wrap ${animClass}`}
      style={{
        width: S.w,
        transition: 'transform 180ms ease-out',
        transform: `translateY(${translate}px)`,
        position: 'relative',
        ...style,
      }}
    >
      <div
        className="paintcan-shadow"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: selected ? -14 : -6,
          transform: 'translateX(-50%)',
          width: selected ? '100%' : '92%',
          height: 14,
          background: 'radial-gradient(ellipse, rgba(50, 30, 15, 0.38), transparent 70%)',
          filter: selected ? 'blur(8px)' : 'blur(4px)',
          opacity: selected ? 0.9 : 0.55,
          transition: 'opacity 180ms ease-out, bottom 180ms ease-out',
          zIndex: 0,
        }}
      />
      {selected ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -18,
            transform: 'translateX(-50%)',
            width: '120%',
            height: 26,
            background: 'radial-gradient(ellipse, rgba(212,169,97,0.55), transparent 70%)',
            filter: 'blur(6px)',
            zIndex: 0,
            pointerEvents: 'none',
          }}
        />
      ) : null}
      {pulse ? (
        <div
          className="paintcan-pulse-ring"
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: S.w + 28,
            height: S.h + 28,
            borderRadius: 20,
            boxShadow:
              '0 0 0 3px rgba(212,169,97,0.85), 0 0 30px 8px rgba(212,169,97,0.45)',
            zIndex: 3,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      <svg
        viewBox={`0 0 ${S.w} ${S.h}`}
        width={S.w}
        height={S.h}
        style={{ display: 'block', position: 'relative', zIndex: 1 }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8d867e" />
            <stop offset="0.18" stopColor="#c9c2b8" />
            <stop offset="0.42" stopColor="#a8a099" />
            <stop offset="0.7" stopColor="#7f7870" />
            <stop offset="1" stopColor="#5a534a" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b8b0a6" />
            <stop offset="0.5" stopColor="#6e665e" />
            <stop offset="1" stopColor="#928a80" />
          </linearGradient>
          <linearGradient id={rimDarkId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6e665e" />
            <stop offset="1" stopColor="#3a3530" />
          </linearGradient>
          {/* Inner-rim shadow ONLY — fades to transparent so the metal body
             shows through as "empty space inside the can". A dark interior
             here was reading as a separate stacked paint colour. */}
          <linearGradient id={insideId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1410" stopOpacity="0.45" />
            <stop offset="0.35" stopColor="#1a1410" stopOpacity="0.1" />
            <stop offset="1" stopColor="#1a1410" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={labelId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f0e6d1" />
            <stop offset="1" stopColor="#d6c8aa" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect
              x={S.rim * 0.3}
              y={S.rim}
              width={S.w - S.rim * 0.6}
              height={S.h - S.rim - S.base}
              rx="3"
            />
          </clipPath>
        </defs>

        {/* Rear rim — hidden on empty cans for a cleaner ghost silhouette */}
        {!isEmpty ? (
          <rect
            x={S.w * 0.35}
            y={2}
            width={S.w * 0.3}
            height={4}
            rx={2}
            fill={`url(#${rimDarkId})`}
            opacity="0.5"
          />
        ) : null}
        {/* Top rim (lid edge). When selected, the inner ellipse is tinted
           with the top paint color so the player can see at a glance what
           will pour — the "spout preview". */}
        <ellipse
          cx={S.w / 2}
          cy={S.rim}
          rx={S.w / 2 - 2}
          ry={S.rim * 0.55}
          fill={`url(#${rimId})`}
          opacity={isEmpty ? 0.55 : 1}
        />
        <ellipse
          cx={S.w / 2}
          cy={S.rim - 1}
          rx={S.w / 2 - 4}
          ry={S.rim * 0.4}
          fill={selected && topHex ? topHex : `url(#${rimDarkId})`}
          opacity={selected && topHex ? 0.92 : isEmpty ? 0.4 : 0.85}
        />
        {selected && topHex ? (
          <ellipse
            cx={S.w / 2}
            cy={S.rim - 2}
            rx={S.w / 2 - 6}
            ry={S.rim * 0.28}
            fill="#fff"
            opacity={0.22}
          />
        ) : null}
        {/* Body. Empty cans render as a dashed ghost outline so they're
           unmistakable as "no paint here" — a solid-metal body with dark
           interior read as "can of black paint" in playtesting. */}
        {isEmpty ? (
          <rect
            x={S.rim * 0.3}
            y={S.rim}
            width={S.w - S.rim * 0.6}
            height={S.h - S.rim - S.base}
            fill="rgba(42, 39, 34, 0.05)"
            stroke="rgba(42, 39, 34, 0.35)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
            rx={3}
          />
        ) : (
          <>
            <rect
              x={S.rim * 0.3}
              y={S.rim}
              width={S.w - S.rim * 0.6}
              height={S.h - S.rim - S.base}
              fill={`url(#${gradId})`}
            />
            {/* Subtle top-of-can shadow in the space above the paint. Fades
               to transparent so the metal body reads through — avoids looking
               like a stacked charcoal layer on top of the paint. */}
            {fillCount < capacity ? (
              <g clipPath={`url(#${clipId})`}>
                <rect
                  x={S.rim * 0.3}
                  y={S.rim}
                  width={S.w - S.rim * 0.6}
                  height={Math.min((capacity - fillCount) * layerH + 4, S.rim * 2.2)}
                  fill={`url(#${insideId})`}
                />
              </g>
            ) : null}
          </>
        )}
        {/* Layers (bottom up) */}
        {!empty &&
          colors.map((hexStr, i) => {
            const y = S.h - S.base - (i + 1) * layerH;
            const isTop = i === colors.length - 1;
            return (
              <g key={i} clipPath={`url(#${clipId})`}>
                <rect
                  x={S.rim * 0.3}
                  y={y}
                  width={S.w - S.rim * 0.6}
                  height={layerH + 1}
                  fill={hexStr}
                />
                <rect
                  x={S.rim * 0.3}
                  y={y + layerH - 2}
                  width={S.w - S.rim * 0.6}
                  height={2}
                  fill="#000"
                  opacity="0.18"
                />
                {isTop ? (
                  <>
                    <ellipse
                      cx={S.w / 2}
                      cy={y + 2}
                      rx={S.w / 2 - 4}
                      ry={2.5}
                      fill="#000"
                      opacity="0.2"
                    />
                    <ellipse
                      cx={S.w / 2}
                      cy={y + 1.5}
                      rx={S.w / 2 - 6}
                      ry={1.6}
                      fill="#fff"
                      opacity="0.18"
                    />
                  </>
                ) : null}
              </g>
            );
          })}
        {/* Body highlight & shadow — only on metal (filled) cans */}
        {!isEmpty ? (
          <>
            <rect
              x={S.rim * 0.3 + 2}
              y={S.rim + 3}
              width={4}
              height={S.h - S.rim - S.base - 6}
              fill="#fff"
              opacity="0.18"
            />
            <rect
              x={S.w - S.rim * 0.3 - 5}
              y={S.rim + 3}
              width={3}
              height={S.h - S.rim - S.base - 6}
              fill="#000"
              opacity="0.22"
            />
          </>
        ) : null}
        {/* No paper label — it was occluding the paint stripes and making
           the can unreadable. Top-color signalling happens via the tinted
           rim on selected cans (see above). */}
        {/* Bottom rim */}
        <ellipse
          cx={S.w / 2}
          cy={S.h - S.base / 2}
          rx={S.w / 2 - 2}
          ry={S.base * 0.55}
          fill={`url(#${rimId})`}
          opacity={isEmpty ? 0.45 : 1}
        />
        <ellipse
          cx={S.w / 2}
          cy={S.h - S.base / 2 + 1}
          rx={S.w / 2 - 4}
          ry={S.base * 0.35}
          fill={`url(#${rimDarkId})`}
          opacity={isEmpty ? 0.35 : 0.8}
        />
      </svg>

    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? (topPaint ? `Can of ${topPaint.name}` : 'Empty can')}
        style={{
          background: 'transparent',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          display: 'inline-block',
        }}
      >
        {inner}
      </button>
    );
  }
  return inner;
}
