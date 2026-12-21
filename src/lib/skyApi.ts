import { supabase, isSupabaseConfigured } from './supabase';
import {
  addLocalLantern,
  createLocalSky,
  getSkyBundle,
} from '../data/mockSky';
import type {
  Lantern,
  LanternColorVariant,
  LanternMessage,
  Sky,
} from '../types/sky';

export interface CreateSkyInput {
  owner_name: string;
  slug: string;
  unlock_at: string;
}

export interface ReleaseLanternInput {
  sky_id: string;
  sky_slug: string;
  sender_name: string;
  relationship_label: string;
  years_known: number;
  color_variant: LanternColorVariant;
  body: string;
  existingLanternCount: number;
}

export interface FetchedSkyData {
  sky: Sky;
  lanterns: Lantern[];
}

export interface FetchedLanternMessage {
  status: 'ok' | 'sealed_by_rls' | 'error';
  message?: LanternMessage;
  error?: string;
}

function normalizeColorVariant(value: string | null | undefined): LanternColorVariant {
  if (
    value === 'amber' ||
    value === 'gold' ||
    value === 'rose' ||
    value === 'peach' ||
    value === 'jade'
  ) {
    return value;
  }
  return 'amber';
}

function pickBalancedPosX(existingCount: number): number {
  const jitter = Math.floor(Math.random() * 11) - 5;
  const raw = 14 + ((existingCount * 37 + 19 + jitter + 72) % 72);
  return Math.max(10, Math.min(90, raw));
}

/**
 * Inserts a new sky into `public.skies` (or local mock storage when env vars are missing).
 */
export async function createSky(input: CreateSkyInput): Promise<Sky> {
  const cleanSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!cleanSlug) {
    throw new Error('Please choose a valid sky link slug.');
  }

  if (!isSupabaseConfigured || !supabase) {
    const bundle = createLocalSky({
      owner_name: input.owner_name.trim(),
      slug: cleanSlug,
      unlock_at: input.unlock_at,
    });
    return bundle.sky;
  }

  const { data, error } = await supabase
    .from('skies')
    .insert({
      slug: cleanSlug,
      owner_name: input.owner_name.trim(),
      unlock_at: input.unlock_at,
    })
    .select('id, slug, owner_name, unlock_at, created_at')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(`The link "/sky/${cleanSlug}" is already taken. Try another slug.`);
    }
    throw new Error(error.message || 'Could not create your sky.');
  }

  return data as Sky;
}

/**
 * Fetches `skies` and `lanterns` by `slug`. Never queries `lantern_messages`.
 */
export async function fetchSkyBySlug(slug: string): Promise<FetchedSkyData | null> {
  const normalized = slug.trim().toLowerCase();

  if (!isSupabaseConfigured || !supabase) {
    const bundle = getSkyBundle(normalized);
    if (!bundle) return null;
    return { sky: bundle.sky, lanterns: bundle.lanterns };
  }

  const { data: sky, error: skyError } = await supabase
    .from('skies')
    .select('id, slug, owner_name, unlock_at, created_at')
    .eq('slug', normalized)
    .maybeSingle();

  if (skyError) {
    throw new Error(skyError.message || 'Failed to load this sky.');
  }
  if (!sky) {
    return null;
  }

  const { data: lanternRows, error: lanternError } = await supabase
    .from('lanterns')
    .select(
      'id, sky_id, sender_name, relationship_label, years_known, avatar_url, pos_x, color_variant, created_at'
    )
    .eq('sky_id', sky.id)
    .order('created_at', { ascending: true });

  if (lanternError) {
    throw new Error(lanternError.message || 'Failed to load lanterns.');
  }

  const lanterns: Lantern[] = (lanternRows ?? []).map((row) => ({
    id: row.id as string,
    sky_id: row.sky_id as string,
    sender_name: row.sender_name as string,
    relationship_label: (row.relationship_label as string | null) ?? null,
    years_known: typeof row.years_known === 'number' ? row.years_known : 1,
    avatar_url: (row.avatar_url as string | null) ?? null,
    pos_x: typeof row.pos_x === 'number' ? row.pos_x : 50,
    color_variant: normalizeColorVariant(row.color_variant as string | null),
    created_at: (row.created_at as string) ?? new Date().toISOString(),
  }));

  return {
    sky: sky as Sky,
    lanterns,
  };
}

/**
 * Inserts lantern metadata into `lanterns`, then inserts the secret text into
 * `lantern_messages` using the returned `lantern.id` and `sky.id`.
 */
export async function releaseLantern(input: ReleaseLanternInput): Promise<Lantern> {
  if (!isSupabaseConfigured || !supabase) {
    const result = addLocalLantern(input.sky_slug, {
      sender_name: input.sender_name,
      relationship_label: input.relationship_label,
      years_known: input.years_known,
      color_variant: input.color_variant,
      body: input.body,
    });
    if (!result) {
      throw new Error('Could not save lantern in mock mode.');
    }
    const created = result.bundle.lanterns.find((l) => l.id === result.lanternId);
    if (!created) {
      throw new Error('Could not locate newly created lantern.');
    }
    return created;
  }

  const posX = pickBalancedPosX(input.existingLanternCount);

  const { data: lanternRow, error: lanternError } = await supabase
    .from('lanterns')
    .insert({
      sky_id: input.sky_id,
      sender_name: input.sender_name.trim(),
      relationship_label: input.relationship_label.trim() || null,
      years_known: Math.max(0, Math.min(15, Math.round(input.years_known))),
      avatar_url: null,
      pos_x: posX,
      color_variant: input.color_variant,
    })
    .select(
      'id, sky_id, sender_name, relationship_label, years_known, avatar_url, pos_x, color_variant, created_at'
    )
    .single();

  if (lanternError || !lanternRow) {
    throw new Error(lanternError?.message || 'Could not release your lantern.');
  }

  const { error: messageError } = await supabase.from('lantern_messages').insert({
    lantern_id: lanternRow.id,
    sky_id: input.sky_id,
    body: input.body.trim(),
  });

  if (messageError) {
    throw new Error(messageError.message || 'Lantern launched, but saving the note failed.');
  }

  return {
    id: lanternRow.id as string,
    sky_id: lanternRow.sky_id as string,
    sender_name: lanternRow.sender_name as string,
    relationship_label: (lanternRow.relationship_label as string | null) ?? null,
    years_known: typeof lanternRow.years_known === 'number' ? lanternRow.years_known : 1,
    avatar_url: (lanternRow.avatar_url as string | null) ?? null,
    pos_x: typeof lanternRow.pos_x === 'number' ? lanternRow.pos_x : posX,
    color_variant: normalizeColorVariant(lanternRow.color_variant as string | null),
    created_at: (lanternRow.created_at as string) ?? new Date().toISOString(),
  };
}

/**
 * Reads `body` from `lantern_messages` ONLY after client-side unlock check passes.
 * Handles RLS empty results gracefully (e.g., clock skew between client & Postgres `now()`).
 */
export async function fetchUnlockedLanternMessage(
  lanternId: string,
  skySlug: string
): Promise<FetchedLanternMessage> {
  if (!isSupabaseConfigured || !supabase) {
    const bundle = getSkyBundle(skySlug);
    const msg = bundle?.messages[lanternId];
    if (!msg) {
      return { status: 'sealed_by_rls' };
    }
    return { status: 'ok', message: msg };
  }

  const { data, error } = await supabase
    .from('lantern_messages')
    .select('lantern_id, sky_id, body')
    .eq('lantern_id', lanternId)
    .maybeSingle();

  if (error) {
    return {
      status: 'error',
      error: error.message || 'Could not read lantern note.',
    };
  }

  if (!data) {
    // RLS policy "Read message only after unlock" hides rows while Postgres now() < unlock_at
    return { status: 'sealed_by_rls' };
  }

  return {
    status: 'ok',
    message: data as LanternMessage,
  };
}
