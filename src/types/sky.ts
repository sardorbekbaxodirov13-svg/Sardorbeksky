export type LanternColorVariant = 'amber' | 'gold' | 'rose' | 'peach' | 'jade';

export interface Sky {
  id: string;
  slug: string;
  owner_name: string;
  unlock_at: string;
  created_at: string;
}

export interface Lantern {
  id: string;
  sky_id: string;
  sender_name: string;
  relationship_label: string | null;
  years_known: number;
  avatar_url: string | null;
  /** Horizontal anchor in percentage (8–92) or normalized (0–1). */
  pos_x: number;
  color_variant: LanternColorVariant;
  created_at: string;
}

export interface LanternMessage {
  lantern_id: string;
  sky_id: string;
  body: string;
}

export interface SkyBundle {
  sky: Sky;
  lanterns: Lantern[];
  messages: Record<string, LanternMessage>;
}

export interface PositionedLantern {
  lantern: Lantern;
  /** Resolved horizontal position percentage (8–92). */
  xPercent: number;
  /** Resolved vertical position percentage from top of sky canvas. */
  yPercent: number;
  /** Visual depth scale (0.86–1.08) for atmospheric layering. */
  scale: number;
  /** Staggered bobbing duration in seconds. */
  floatDuration: number;
  /** Staggered negative animation delay in seconds. */
  floatDelay: number;
  /** Subtle sway amplitude in degrees. */
  swayDeg: number;
  /** Vertical bob amplitude in pixels. */
  bobPx: number;
  /** Z-index layer so higher/foreground lanterns stack cleanly. */
  zIndex: number;
}
