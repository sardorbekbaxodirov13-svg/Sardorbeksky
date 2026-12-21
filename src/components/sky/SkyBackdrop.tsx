import { useMemo, type CSSProperties } from 'react';

interface StarSpec {
  id: number;
  x: number;
  y: number;
  size: number;
  minOpacity: number;
  maxOpacity: number;
  duration: number;
  delay: number;
}

/** Deterministic PRNG so the starfield never flickers on re-renders. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function SkyBackdrop() {
  const stars = useMemo<StarSpec[]>(() => {
    const rand = mulberry32(20270101);
    return Array.from({ length: 78 }, (_, id) => {
      const y = rand() * 72; // Concentrate stars above the horizon
      const size = rand() > 0.86 ? 2.2 : rand() > 0.5 ? 1.5 : 1.05;
      return {
        id,
        x: rand() * 100,
        y,
        size,
        minOpacity: 0.16 + rand() * 0.25,
        maxOpacity: 0.55 + rand() * 0.4,
        duration: 3.2 + rand() * 4.8,
        delay: -rand() * 6,
      };
    });
  }, []);

  const stringBulbs = useMemo(
    () => [
      { cx: 56, cy: 52 },
      { cx: 122, cy: 61 },
      { cx: 192, cy: 64 },
      { cx: 262, cy: 58 },
      { cx: 332, cy: 48 },
      { cx: 404, cy: 58 },
      { cx: 476, cy: 64 },
      { cx: 548, cy: 61 },
      { cx: 618, cy: 52 },
      { cx: 690, cy: 46 },
      { cx: 762, cy: 57 },
      { cx: 834, cy: 63 },
      { cx: 906, cy: 59 },
      { cx: 974, cy: 50 },
      { cx: 1042, cy: 58 },
      { cx: 1112, cy: 63 },
      { cx: 1180, cy: 55 },
      { cx: 1244, cy: 48 },
    ],
    []
  );

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Base night sky gradient */}
      <div className="night-sky-gradient absolute inset-0" />

      {/* Soft twilight horizon bloom */}
      <div
        className="absolute inset-x-0 bottom-0 h-[44%]"
        style={{
          background:
            'radial-gradient(ellipse 85% 60% at 50% 96%, rgba(164, 96, 132, 0.26) 0%, rgba(79, 52, 118, 0.16) 45%, transparent 78%)',
        }}
      />

      {/* Subtle twinkling starfield */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <span
            key={star.id}
            className="star-dot absolute rounded-full bg-[#f7f2e8]"
            style={
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                boxShadow:
                  star.size > 1.8
                    ? '0 0 6px rgba(255, 240, 209, 0.65)'
                    : undefined,
                '--star-min-opacity': star.minOpacity,
                '--star-max-opacity': star.maxOpacity,
                '--star-duration': `${star.duration}s`,
                '--star-delay': `${star.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Crescent moon in upper right */}
      <div className="absolute top-[7%] right-[8%] sm:top-[8%] sm:right-[11%]">
        <div
          className="relative flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20"
          style={{
            filter: 'drop-shadow(0 0 22px rgba(255, 238, 198, 0.34))',
          }}
        >
          <div
            className="absolute inset-[-45%] rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 236, 196, 0.18) 0%, rgba(190, 174, 235, 0.06) 45%, transparent 72%)',
            }}
          />
          <svg
            viewBox="0 0 64 64"
            className="relative h-12 w-12 sm:h-14 sm:w-14"
            fill="none"
          >
            <defs>
              <linearGradient id="moonGrad" x1="12" y1="8" x2="50" y2="54" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fff7e2" />
                <stop offset="55%" stopColor="#f8dfac" />
                <stop offset="100%" stopColor="#d9b984" />
              </linearGradient>
            </defs>
            <path
              d="M42.8 46.2A21.5 21.5 0 0 1 21.4 13.8a21.5 21.5 0 1 0 28.8 28.4 21.4 21.4 0 0 1-7.4 4Z"
              fill="url(#moonGrad)"
            />
          </svg>
        </div>
      </div>

      {/* Drifting cloud layer 1 (higher, slower, softer violet-indigo) */}
      <div className="cloud-layer-back absolute inset-x-[-15%] top-[16%] h-40 opacity-35 sm:top-[18%]">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="cloudBackGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6f63a8" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#2c2454" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d="M0 170 Q120 118 250 138 Q350 86 490 124 Q620 96 760 132 Q910 74 1070 122 Q1210 92 1330 136 Q1390 124 1440 142 L1440 220 L0 220 Z"
            fill="url(#cloudBackGrad)"
          />
        </svg>
      </div>

      {/* Drifting cloud layer 2 (mid-lower, warmer twilight mist) */}
      <div className="cloud-layer-front absolute inset-x-[-18%] top-[44%] h-44 opacity-30 sm:top-[42%]">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="cloudFrontGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#946f9d" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#261c44" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 165 Q150 105 310 140 Q460 88 640 134 Q780 94 940 138 Q1120 86 1280 132 Q1370 116 1440 146 L1440 220 L0 220 Z"
            fill="url(#cloudFrontGrad)"
          />
        </svg>
      </div>

      {/* Distant rolling hills + calm dark lake reflection */}
      <div className="absolute inset-x-0 bottom-0 h-[28%] min-h-[168px] max-h-[260px]">
        <svg
          viewBox="0 0 1280 260"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          <defs>
            <linearGradient id="farHillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22193c" />
              <stop offset="100%" stopColor="#141028" />
            </linearGradient>
            <linearGradient id="nearHillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16112b" />
              <stop offset="100%" stopColor="#0b0918" />
            </linearGradient>
            <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120f26" />
              <stop offset="50%" stopColor="#0c0b1d" />
              <stop offset="100%" stopColor="#070712" />
            </linearGradient>
          </defs>

          {/* Far mountain/hill ridge */}
          <path
            d="M0 118 Q160 64 340 96 Q520 52 720 88 Q920 48 1110 86 Q1200 72 1280 94 L1280 260 L0 260 Z"
            fill="url(#farHillGrad)"
          />

          {/* Near hill ridge */}
          <path
            d="M0 146 Q210 92 430 132 Q660 94 900 126 Q1100 98 1280 128 L1280 260 L0 260 Z"
            fill="url(#nearHillGrad)"
          />

          {/* Water band below hills */}
          <rect x="0" y="158" width="1280" height="102" fill="url(#waterGrad)" />

          {/* Subtle golden water shimmer lines */}
          <ellipse cx="640" cy="182" rx="280" ry="6" fill="#ffbe6b" fillOpacity="0.06" />
          <ellipse cx="320" cy="196" rx="140" ry="4" fill="#ffbe6b" fillOpacity="0.05" />
          <ellipse cx="960" cy="192" rx="160" ry="4" fill="#ffbe6b" fillOpacity="0.05" />
        </svg>

        {/* Wooden dock with warm string lights along the bottom edge */}
        <svg
          viewBox="0 0 1280 150"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[126px] w-full sm:h-[144px]"
          fill="none"
        >
          <defs>
            <linearGradient id="dockDeckGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#261b18" />
              <stop offset="45%" stopColor="#1b1313" />
              <stop offset="100%" stopColor="#0e0a0c" />
            </linearGradient>
            <linearGradient id="postGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2f211c" />
              <stop offset="55%" stopColor="#1e1514" />
              <stop offset="100%" stopColor="#120c0d" />
            </linearGradient>
            <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#ffba5a" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ff9a3c" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Wooden dock posts supporting the string lights */}
          {[28, 332, 690, 974, 1252].map((x) => (
            <g key={x}>
              <rect x={x - 7} y="38" width="14" height="112" rx="2" fill="url(#postGrad)" />
              <rect x={x - 9} y="35" width="18" height="6" rx="2" fill="#3a2922" />
            </g>
          ))}

          {/* Draped string light wires between posts */}
          <path
            d="M28 46 Q180 78 332 46 Q511 80 690 46 Q832 76 974 46 Q1113 76 1252 46"
            stroke="#3a2c29"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Warm glowing string light bulbs */}
          {stringBulbs.map((bulb, idx) => (
            <g
              key={bulb.cx}
              className="dock-bulb"
              style={
                {
                  '--bulb-duration': `${3.2 + (idx % 4) * 0.65}s`,
                  '--bulb-delay': `${-(idx * 0.4)}s`,
                } as CSSProperties
              }
            >
              <circle cx={bulb.cx} cy={bulb.cy} r="18" fill="url(#bulbGlow)" />
              <circle cx={bulb.cx} cy={bulb.cy} r="3.2" fill="#fff3cc" />
            </g>
          ))}

          {/* Wooden dock deck surface */}
          <path
            d="M0 100 L1280 100 L1280 150 L0 150 Z"
            fill="url(#dockDeckGrad)"
          />
          {/* Top dock edge highlight catching string-light warmth */}
          <line
            x1="0"
            y1="100.5"
            x2="1280"
            y2="100.5"
            stroke="#c8925d"
            strokeOpacity="0.28"
            strokeWidth="1.5"
          />
          {/* Subtle wooden plank grooves */}
          <line x1="0" y1="115" x2="1280" y2="115" stroke="#09070a" strokeOpacity="0.7" strokeWidth="1.2" />
          <line x1="0" y1="131" x2="1280" y2="131" stroke="#09070a" strokeOpacity="0.75" strokeWidth="1.2" />
          {[140, 310, 495, 670, 860, 1055, 1190].map((px) => (
            <line
              key={px}
              x1={px}
              y1="100"
              x2={px + (px > 640 ? 18 : -18)}
              y2="150"
              stroke="#080609"
              strokeOpacity="0.6"
              strokeWidth="1.2"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
