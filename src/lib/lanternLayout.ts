import type { Lantern, PositionedLantern } from '../types/sky';

const MIN_X = 8;
const MAX_X = 92;
const MIN_Y = 12; // Highest altitude (15 years known)
const MAX_Y = 66; // Lowest altitude (0 years known, stays comfortably above hills & dock)

/** Deterministic hash from lantern id for staggered animation timing & gentle jitter. */
function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Normalizes `pos_x` into 8%–92% regardless of whether the database stores
 * a 0..1 float or a 0..100 percentage.
 */
function normalizePosX(raw: number): number {
  const asPercent = raw >= 0 && raw <= 1 ? raw * 100 : raw;
  return clamp(asPercent, MIN_X, MAX_X);
}

/**
 * Maps `years_known` (0–15) to vertical altitude in the sky.
 * Longer friendships float higher (smaller `yPercent`).
 */
export function yearsToAltitudePercent(yearsKnown: number): number {
  const clampedYears = clamp(yearsKnown, 0, 15);
  const ratio = clampedYears / 15;
  // Slightly curved so mid-to-long friendships open up nicely in the upper sky
  const eased = Math.pow(ratio, 0.92);
  return MAX_Y - eased * (MAX_Y - MIN_Y);
}

/**
 * Computes collision-aware positions for all lanterns in the sky.
 *
 * Uses iterative 2D separation weighted heavily along the horizontal axis
 * (preserving the altitude meaning of `years_known` while gently nudging
 * vertically if a horizontal band is very dense).
 */
export function layoutLanterns(
  lanterns: Lantern[],
  viewportWidth: number
): PositionedLantern[] {
  if (lanterns.length === 0) return [];

  const isCompact = viewportWidth < 640;
  const isMedium = viewportWidth >= 640 && viewportWidth < 1024;

  // Minimum center-to-center spacing in percentage of the sky canvas
  // Accounts for lantern SVG + attached paper tag width/height
  const minDx = isCompact ? 23 : isMedium ? 16 : 12.5;
  const minDy = isCompact ? 11.5 : 10.5;

  const nodes = lanterns.map((lantern, index) => {
    const h1 = hashString(lantern.id);
    const h2 = hashString(`${lantern.id}:y`);
    const baseAltitude = yearsToAltitudePercent(lantern.years_known);
    // Small deterministic vertical offset (+/- 2.2%) so equal years_known feel organic
    const initialY = clamp(baseAltitude + (h2 - 0.5) * 4.4, MIN_Y, MAX_Y);
    const initialX = normalizePosX(lantern.pos_x);

    return {
      lantern,
      index,
      x: initialX,
      y: initialY,
      targetY: baseAltitude,
      h1,
    };
  });

  // Sort top-to-bottom for stable deterministic relaxation
  nodes.sort((a, b) => a.y - b.y || a.x - b.x);

  const iterations = 48;
  for (let iter = 0; iter < iterations; iter += 1) {
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];

        const dx = b.x - a.x;
        const dy = b.y - a.y;

        const overlapX = minDx - Math.abs(dx);
        const overlapY = minDy - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          // Prefer horizontal separation so altitude stays faithful to years_known
          const dirX = dx === 0 ? (a.h1 > b.h1 ? 1 : -1) : Math.sign(dx);
          const dirY = dy === 0 ? (i % 2 === 0 ? -1 : 1) : Math.sign(dy);

          const pushX = overlapX * 0.42;
          const pushY = overlapY * 0.24;

          a.x = clamp(a.x - dirX * pushX, MIN_X, MAX_X);
          b.x = clamp(b.x + dirX * pushX, MIN_X, MAX_X);

          // Only nudge vertically within +/- 7% of the lantern's true altitude band
          a.y = clamp(
            a.y - dirY * pushY,
            Math.max(MIN_Y, a.targetY - 7),
            Math.min(MAX_Y, a.targetY + 7)
          );
          b.y = clamp(
            b.y + dirY * pushY,
            Math.max(MIN_Y, b.targetY - 7),
            Math.min(MAX_Y, b.targetY + 7)
          );
        }
      }
    }

    // Gentle gravity back toward true altitude band
    for (const node of nodes) {
      node.y += (node.targetY - node.y) * 0.04;
      node.x = clamp(node.x, MIN_X, MAX_X);
      node.y = clamp(node.y, MIN_Y, MAX_Y);
    }
  }

  return nodes.map((node) => {
    const hSpeed = hashString(`${node.lantern.id}:speed`);
    const hDelay = hashString(`${node.lantern.id}:delay`);
    const hSway = hashString(`${node.lantern.id}:sway`);

    // Subtle atmospheric depth: slightly smaller high in the sky, slightly larger closer to the dock
    const altitudeProgress = (node.y - MIN_Y) / (MAX_Y - MIN_Y);
    const scale = Number((0.88 + altitudeProgress * 0.16).toFixed(2));

    return {
      lantern: node.lantern,
      xPercent: Number(node.x.toFixed(2)),
      yPercent: Number(node.y.toFixed(2)),
      scale,
      floatDuration: Number((5.2 + hSpeed * 3.4).toFixed(2)),
      floatDelay: Number((-hDelay * 6.5).toFixed(2)),
      swayDeg: Number((1.4 + hSway * 1.8).toFixed(2)),
      bobPx: Math.round(6 + hSpeed * 5),
      zIndex: Math.round(10 + altitudeProgress * 20),
    };
  });
}

/** Formats the tag subtitle cleanly: e.g., "Best Friend • 6 yrs", "University", or "Opening soon". */
export function formatLanternSubtitle(lantern: Lantern): string {
  const label = lantern.relationship_label?.trim();
  const years = lantern.years_known;

  if (label && label.toLowerCase() === 'opening soon') {
    return 'Opening soon';
  }
  if (label && years > 0) {
    // Keep University-only or concise tags varied & clean while honoring years_known
    return `${label} • ${years} ${years === 1 ? 'yr' : 'yrs'}`;
  }
  if (label) {
    return label;
  }
  if (years > 0) {
    return `${years} ${years === 1 ? 'yr' : 'yrs'}`;
  }
  return 'Opening soon';
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
