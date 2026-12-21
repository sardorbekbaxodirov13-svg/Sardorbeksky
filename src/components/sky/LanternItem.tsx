import type { CSSProperties } from 'react';
import { Lock } from 'lucide-react';
import type { LanternColorVariant, PositionedLantern } from '../../types/sky';
import { formatLanternSubtitle, getInitials } from '../../lib/lanternLayout';

interface LanternItemProps {
  item: PositionedLantern;
  isLocked: boolean;
  isRising?: boolean;
  onSelect: (item: PositionedLantern) => void;
}

interface LanternPalette {
  top: string;
  mid: string;
  bottom: string;
  rib: string;
  halo: string;
  badgeBg: string;
  badgeText: string;
}

const PALETTES: Record<LanternColorVariant, LanternPalette> = {
  amber: {
    top: '#ff9d47',
    mid: '#ffc66d',
    bottom: '#fff1bd',
    rib: '#c7611d',
    halo: 'rgba(255, 174, 76, 0.42)',
    badgeBg: '#f3d5a5',
    badgeText: '#6f3a0e',
  },
  gold: {
    top: '#f0b840',
    mid: '#ffe07d',
    bottom: '#fff7d4',
    rib: '#b57b16',
    halo: 'rgba(255, 212, 102, 0.4)',
    badgeBg: '#f6e2a4',
    badgeText: '#69490a',
  },
  rose: {
    top: '#e36f7d',
    mid: '#f7a19a',
    bottom: '#ffe8d1',
    rib: '#a63e52',
    halo: 'rgba(243, 128, 140, 0.38)',
    badgeBg: '#f4ced3',
    badgeText: '#762637',
  },
  peach: {
    top: '#f28761',
    mid: '#ffba8a',
    bottom: '#fff0cf',
    rib: '#b84f30',
    halo: 'rgba(255, 159, 114, 0.4)',
    badgeBg: '#f6d4c2',
    badgeText: '#7a3319',
  },
  jade: {
    top: '#5bb5a2',
    mid: '#9ce0c4',
    bottom: '#effce6',
    rib: '#2d7a6c',
    halo: 'rgba(116, 212, 184, 0.34)',
    badgeBg: '#cdebe0',
    badgeText: '#1c5449',
  },
};

export function LanternItem({
  item,
  isLocked,
  isRising = false,
  onSelect,
}: LanternItemProps) {
  const { lantern, xPercent, yPercent, scale, floatDuration, floatDelay, swayDeg, bobPx, zIndex } =
    item;
  const palette = PALETTES[lantern.color_variant] ?? PALETTES.amber;
  const subtitle = formatLanternSubtitle(lantern);
  const initials = getInitials(lantern.sender_name);
  const gradId = `lantern-body-${lantern.id}`;
  const flameId = `lantern-flame-${lantern.id}`;
  const riseDistanceVh = Math.max(24, Math.round(90 - yPercent));

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        zIndex: isRising ? 35 : zIndex,
      }}
    >
      <div
        className={isRising ? 'lantern-rising' : undefined}
        style={
          isRising
            ? ({ '--rise-distance': `${riseDistanceVh}vh` } as CSSProperties)
            : undefined
        }
      >
        <div
          className="lantern-bob"
          style={
            {
              '--float-duration': `${floatDuration}s`,
              '--float-delay': `${floatDelay}s`,
              '--sway-deg': `${swayDeg}deg`,
              '--bob-px': `${bobPx}px`,
            } as CSSProperties
          }
        >
        <button
          type="button"
          onClick={() => onSelect(item)}
          aria-label={`Lantern from ${lantern.sender_name}, ${subtitle}${isLocked ? ', locked' : ', unlocked'}`}
          className="group relative flex flex-col items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/90 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1230]"
          style={{
            transform: `scale(${scale})`,
          }}
        >
          {/* Ambient radial glow behind the paper lantern */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[-14px] h-24 w-24 rounded-full blur-xl transition-transform duration-300 group-hover:scale-125"
            style={{ backgroundColor: palette.halo }}
          />

          {/* Glowing SVG paper lantern */}
          <svg
            viewBox="0 0 64 78"
            className="relative h-[54px] w-[44px] drop-shadow-[0_6px_14px_rgba(255,176,82,0.28)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 sm:h-[62px] sm:w-[50px]"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradId} x1="32" y1="6" x2="32" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={palette.top} />
                <stop offset="56%" stopColor={palette.mid} />
                <stop offset="100%" stopColor={palette.bottom} />
              </linearGradient>
              <radialGradient id={flameId} cx="50%" cy="62%" r="44%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
                <stop offset="45%" stopColor="#ffe79e" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#ffae42" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Tapered lantern body */}
            <path
              d="M20 9 C24 5.5, 40 5.5, 44 9 C53 16, 56 30, 51 48 C48.5 56.5, 44.5 63.5, 42 66.5 L22 66.5 C19.5 63.5, 15.5 56.5, 13 48 C8 30, 11 16, 20 9 Z"
              fill={`url(#${gradId})`}
            />

            {/* Soft inner candle glow */}
            <ellipse
              cx="32"
              cy="44"
              rx="15"
              ry="19"
              fill={`url(#${flameId})`}
              className="lantern-flame-glow"
            />

            {/* Delicate paper ribs */}
            <path
              d="M25 8 C19 22, 18.5 42, 24.5 66"
              stroke={palette.rib}
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <path
              d="M39 8 C45 22, 45.5 42, 39.5 66"
              stroke={palette.rib}
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <path
              d="M32 7 L32 66"
              stroke={palette.rib}
              strokeOpacity="0.2"
              strokeWidth="0.9"
            />

            {/* Top paper rim */}
            <ellipse cx="32" cy="9" rx="11.5" ry="2.6" fill={palette.rib} fillOpacity="0.32" />

            {/* Bottom bamboo opening & tiny flame wick */}
            <ellipse cx="32" cy="66.5" rx="10" ry="2.4" fill="#5b341e" fillOpacity="0.72" />
            <ellipse cx="32" cy="64" rx="3.2" ry="4.5" fill="#fffdf0" />
            <ellipse cx="32" cy="65" rx="1.6" ry="2.4" fill="#ffbe44" />

            {/* Thin string down to the paper tag */}
            <line
              x1="32"
              y1="68.5"
              x2="32"
              y2="78"
              stroke="#e5cfb2"
              strokeOpacity="0.58"
              strokeWidth="1"
            />
          </svg>

          {/* Attached small paper tag */}
          <div className="relative -mt-0.5 flex max-w-[138px] items-center gap-1.5 rounded-[7px] border border-[#e6d5b8]/70 bg-[#faf1e1]/95 px-2 py-1 text-left shadow-[0_6px_16px_rgba(6,8,20,0.45)] backdrop-blur-xs transition-transform duration-200 group-hover:scale-[1.03] sm:max-w-[154px]">
            {/* Tiny punched string eyelet at top center */}
            <span
              aria-hidden="true"
              className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full border border-[#c8b28e] bg-[#241b35]"
            />

            {/* Avatar image or initials */}
            {lantern.avatar_url ? (
              <img
                src={lantern.avatar_url}
                alt=""
                className="h-5 w-5 shrink-0 rounded-full object-cover ring-1 ring-[#3a2618]/15"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold tracking-tight"
                style={{
                  backgroundColor: palette.badgeBg,
                  color: palette.badgeText,
                }}
              >
                {initials}
              </span>
            )}

            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-1">
                <span className="truncate text-[11px] font-semibold text-[#231814] sm:text-[11.5px]">
                  {lantern.sender_name}
                </span>
                {isLocked && (
                  <Lock
                    className="h-2.5 w-2.5 shrink-0 text-[#8a6d56]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="truncate text-[9.5px] font-medium text-[#6f5948] sm:text-[10px]">
                {subtitle}
              </p>
            </div>
          </div>
        </button>
        </div>
      </div>
    </div>
  );
}
