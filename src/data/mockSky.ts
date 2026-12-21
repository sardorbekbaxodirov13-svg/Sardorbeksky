import type {
  Lantern,
  LanternColorVariant,
  LanternMessage,
  Sky,
  SkyBundle,
} from '../types/sky';

const STORAGE_KEY = 'lantern-sky:bundles:v1';

/** Crisp inline SVG avatar badge for a couple of mock lanterns to showcase avatar_url support. */
function makePortraitAvatar(bg: string, accent: string, hair: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
    <rect width="40" height="40" rx="20" fill="${bg}"/>
    <circle cx="20" cy="15.5" r="6.5" fill="${accent}"/>
    <path d="M13.5 14.5c0-4.4 2.9-7.5 6.5-7.5s6.5 3.1 6.5 7.5c-1.8-2.1-4.1-3-6.5-3s-4.7.9-6.5 3Z" fill="${hair}"/>
    <path d="M8.5 36c1.6-6.2 6.1-9.5 11.5-9.5S29.9 29.8 31.5 36" fill="${accent}"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const TIMUR_SKY_ID = '7b4d2b4e-8d1a-4c60-9d21-1f8e4e202701';

export const SEEDED_TIMUR_SKY: Sky = {
  id: TIMUR_SKY_ID,
  slug: 'timur-2027',
  owner_name: 'Timur',
  unlock_at: '2027-01-01T00:00:00Z',
  created_at: '2026-12-12T18:00:00Z',
};

export const SEEDED_TIMUR_LANTERNS: Lantern[] = [
  {
    id: 'lan-01',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Aziza',
    relationship_label: 'Sister',
    years_known: 15,
    avatar_url: makePortraitAvatar('#3d2552', '#f5cfa0', '#1d1428'),
    pos_x: 50,
    color_variant: 'gold',
    created_at: '2026-12-12T19:10:00Z',
  },
  {
    id: 'lan-02',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Rustam',
    relationship_label: 'Childhood',
    years_known: 14,
    avatar_url: null,
    pos_x: 24,
    color_variant: 'amber',
    created_at: '2026-12-12T20:05:00Z',
  },
  {
    id: 'lan-03',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Kamila',
    relationship_label: 'Childhood',
    years_known: 12,
    avatar_url: makePortraitAvatar('#23384d', '#f1c7a4', '#2c1b18'),
    pos_x: 78,
    color_variant: 'rose',
    created_at: '2026-12-13T09:30:00Z',
  },
  {
    id: 'lan-04',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Sardor',
    relationship_label: 'Best Friend',
    years_known: 10,
    avatar_url: null,
    pos_x: 37,
    color_variant: 'amber',
    created_at: '2026-12-13T14:22:00Z',
  },
  {
    id: 'lan-05',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Madina',
    relationship_label: 'Cousin',
    years_known: 11,
    avatar_url: null,
    pos_x: 64,
    color_variant: 'peach',
    created_at: '2026-12-14T08:15:00Z',
  },
  {
    id: 'lan-06',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Jasur',
    relationship_label: 'Best Friend',
    years_known: 6,
    avatar_url: makePortraitAvatar('#283b36', '#ecc19c', '#18181f'),
    pos_x: 16,
    color_variant: 'gold',
    created_at: '2026-12-14T16:40:00Z',
  },
  {
    id: 'lan-07',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Dilnoza',
    relationship_label: 'University',
    years_known: 8,
    avatar_url: null,
    pos_x: 52,
    color_variant: 'rose',
    created_at: '2026-12-15T11:00:00Z',
  },
  {
    id: 'lan-08',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Bekzod',
    relationship_label: 'University',
    years_known: 7,
    avatar_url: null,
    pos_x: 84,
    color_variant: 'amber',
    created_at: '2026-12-15T19:45:00Z',
  },
  {
    id: 'lan-09',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Farida',
    relationship_label: 'Mentor',
    years_known: 5,
    avatar_url: null,
    pos_x: 30,
    color_variant: 'peach',
    created_at: '2026-12-16T07:50:00Z',
  },
  {
    id: 'lan-10',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Alisher',
    relationship_label: 'Co-founder',
    years_known: 4,
    avatar_url: makePortraitAvatar('#3f2c24', '#e8b994', '#16141a'),
    pos_x: 70,
    color_variant: 'jade',
    created_at: '2026-12-16T21:18:00Z',
  },
  {
    id: 'lan-11',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Lola',
    relationship_label: 'Design Studio',
    years_known: 3,
    avatar_url: null,
    pos_x: 45,
    color_variant: 'amber',
    created_at: '2026-12-17T10:05:00Z',
  },
  {
    id: 'lan-12',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Otabek',
    relationship_label: 'Bandmate',
    years_known: 2,
    avatar_url: null,
    pos_x: 14,
    color_variant: 'rose',
    created_at: '2026-12-17T18:30:00Z',
  },
  {
    id: 'lan-13',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Nargiza',
    relationship_label: 'Book Club',
    years_known: 2,
    avatar_url: null,
    pos_x: 86,
    color_variant: 'gold',
    created_at: '2026-12-18T13:12:00Z',
  },
  {
    id: 'lan-14',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Sherzod',
    relationship_label: 'Opening soon',
    years_known: 1,
    avatar_url: null,
    pos_x: 34,
    color_variant: 'peach',
    created_at: '2026-12-19T09:20:00Z',
  },
  {
    id: 'lan-15',
    sky_id: TIMUR_SKY_ID,
    sender_name: 'Yulduz',
    relationship_label: 'Opening soon',
    years_known: 0,
    avatar_url: null,
    pos_x: 62,
    color_variant: 'jade',
    created_at: '2026-12-19T22:45:00Z',
  },
];

export const SEEDED_TIMUR_MESSAGES: Record<string, LanternMessage> = {
  'lan-01': {
    lantern_id: 'lan-01',
    sky_id: TIMUR_SKY_ID,
    body: 'Watching you grow into the calmest, kindest version of yourself this year has been my favorite gift. Wishing you an unhurried 2027 filled with quiet mornings and bold ideas.',
  },
  'lan-02': {
    lantern_id: 'lan-02',
    sky_id: TIMUR_SKY_ID,
    body: 'Fourteen years since we were trading football cards in the courtyard. Still the first person I call when something good happens. Here is to many more.',
  },
  'lan-03': {
    lantern_id: 'lan-03',
    sky_id: TIMUR_SKY_ID,
    body: 'May 2027 bring you the exact kind of luck you always quietly create for everyone around you.',
  },
  'lan-04': {
    lantern_id: 'lan-04',
    sky_id: TIMUR_SKY_ID,
    body: 'Ten years of late-night tea and half-baked plans that somehow turned into real memories. Proud of everything you built this year, brother.',
  },
  'lan-05': {
    lantern_id: 'lan-05',
    sky_id: TIMUR_SKY_ID,
    body: 'Saving a seat for you at the next family plov. Wishing you warmth, health, and a passport full of new stamps.',
  },
  'lan-06': {
    lantern_id: 'lan-06',
    sky_id: TIMUR_SKY_ID,
    body: 'Six years of friendship and zero dull conversations. Keep chasing the weird, ambitious ideas—they suit you.',
  },
  'lan-07': {
    lantern_id: 'lan-07',
    sky_id: TIMUR_SKY_ID,
    body: 'From surviving calculus lectures to cheering each other on across time zones—so grateful our paths crossed at university.',
  },
  'lan-08': {
    lantern_id: 'lan-08',
    sky_id: TIMUR_SKY_ID,
    body: 'Next reunion is on me. Wishing you clean builds, clear skies, and plenty of rest in the new year.',
  },
  'lan-09': {
    lantern_id: 'lan-09',
    sky_id: TIMUR_SKY_ID,
    body: 'Your curiosity and care for craft stand out every single time. Never lose that patience.',
  },
  'lan-10': {
    lantern_id: 'lan-10',
    sky_id: TIMUR_SKY_ID,
    body: 'Thank you for keeping your cool during every launch week. Excited for what we ship next year.',
  },
  'lan-11': {
    lantern_id: 'lan-11',
    sky_id: TIMUR_SKY_ID,
    body: 'Best design critiques in the studio. Wishing you a year of projects you are genuinely proud to sign.',
  },
  'lan-12': {
    lantern_id: 'lan-12',
    sky_id: TIMUR_SKY_ID,
    body: 'Still waiting for us to record that acoustic track properly. Happy 2027, Timur!',
  },
  'lan-13': {
    lantern_id: 'lan-13',
    sky_id: TIMUR_SKY_ID,
    body: 'Your book recommendations reshaped my whole autumn reading list. Wishing you slow Sundays and great chapters ahead.',
  },
  'lan-14': {
    lantern_id: 'lan-14',
    sky_id: TIMUR_SKY_ID,
    body: 'Only met this year, yet it feels like we have been trading stories for ages. Glad you are in my corner.',
  },
  'lan-15': {
    lantern_id: 'lan-15',
    sky_id: TIMUR_SKY_ID,
    body: 'A tiny lantern for a brand-new friendship—may 2027 be luminous for you!',
  },
};

export const SEEDED_BUNDLE: SkyBundle = {
  sky: SEEDED_TIMUR_SKY,
  lanterns: SEEDED_TIMUR_LANTERNS,
  messages: SEEDED_TIMUR_MESSAGES,
};

function loadStoredBundles(): Record<string, SkyBundle> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SkyBundle>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveStoredBundles(bundles: Record<string, SkyBundle>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bundles));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function getSkyBundle(slug: string): SkyBundle | null {
  const normalized = slug.trim().toLowerCase();
  const stored = loadStoredBundles();
  if (stored[normalized]) {
    return stored[normalized];
  }
  if (normalized === SEEDED_TIMUR_SKY.slug) {
    return SEEDED_BUNDLE;
  }
  return null;
}

export function listRecentSkies(): Sky[] {
  const stored = loadStoredBundles();
  const skies = Object.values(stored).map((b) => b.sky);
  if (!skies.some((s) => s.slug === SEEDED_TIMUR_SKY.slug)) {
    skies.unshift(SEEDED_TIMUR_SKY);
  }
  return skies;
}

export function createLocalSky(input: {
  owner_name: string;
  slug: string;
  unlock_at: string;
}): SkyBundle {
  const cleanSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const sky: Sky = {
    id: crypto.randomUUID ? crypto.randomUUID() : `sky-${Date.now()}`,
    slug: cleanSlug || `sky-${Date.now().toString(36)}`,
    owner_name: input.owner_name.trim(),
    unlock_at: input.unlock_at,
    created_at: new Date().toISOString(),
  };

  const bundle: SkyBundle = {
    sky,
    lanterns: [],
    messages: {},
  };

  const stored = loadStoredBundles();
  stored[sky.slug] = bundle;
  saveStoredBundles(stored);
  return bundle;
}

export function addLocalLantern(
  slug: string,
  input: {
    sender_name: string;
    relationship_label: string;
    years_known: number;
    color_variant: LanternColorVariant;
    body: string;
  }
): { bundle: SkyBundle; lanternId: string } | null {
  const existing = getSkyBundle(slug);
  if (!existing) return null;

  const lanternId = crypto.randomUUID
    ? crypto.randomUUID()
    : `lan-${Date.now()}`;

  // Pick a balanced pos_x in 14–86 that avoids the most crowded horizontal bands
  const seedPos = 14 + ((existing.lanterns.length * 37 + 19) % 72);

  const newLantern: Lantern = {
    id: lanternId,
    sky_id: existing.sky.id,
    sender_name: input.sender_name.trim(),
    relationship_label: input.relationship_label.trim() || null,
    years_known: Math.max(0, Math.min(15, Math.round(input.years_known))),
    avatar_url: null,
    pos_x: seedPos,
    color_variant: input.color_variant,
    created_at: new Date().toISOString(),
  };

  const newMessage: LanternMessage = {
    lantern_id: lanternId,
    sky_id: existing.sky.id,
    body: input.body.trim(),
  };

  const updated: SkyBundle = {
    sky: existing.sky,
    lanterns: [...existing.lanterns, newLantern],
    messages: {
      ...existing.messages,
      [lanternId]: newMessage,
    },
  };

  const stored = loadStoredBundles();
  stored[existing.sky.slug] = updated;
  saveStoredBundles(stored);
  return { bundle: updated, lanternId };
}
