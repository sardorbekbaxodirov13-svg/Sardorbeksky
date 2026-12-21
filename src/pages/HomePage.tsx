import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, Flame, Loader2, Sparkles } from 'lucide-react';
import { SkyBackdrop } from '../components/sky/SkyBackdrop';
import { SEEDED_TIMUR_LANTERNS, SEEDED_TIMUR_SKY } from '../data/mockSky';
import { createSky } from '../lib/skyApi';
import { isSupabaseConfigured } from '../lib/supabase';

function getNextNewYearYear(): number {
  return new Date().getFullYear() + 1;
}

function getNextNewYearLocalDatetime(): string {
  const nextYear = getNextNewYearYear();
  return `${nextYear}-01-01T00:00`;
}

function slugifyName(name: string, year: number): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base ? `${base}-${year}` : '';
}

export function HomePage() {
  const navigate = useNavigate();
  const nextYear = useMemo(() => getNextNewYearYear(), []);
  const [ownerName, setOwnerName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [unlockAt, setUnlockAt] = useState(() => getNextNewYearLocalDatetime());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Lantern Sky — Release Wishes Into the Night';
  }, []);

  const previewSlug = (slug || slugifyName(ownerName, nextYear) || `your-name-${nextYear}`).trim();

  const handleNameChange = (value: string) => {
    setOwnerName(value);
    if (!slugTouched) {
      setSlug(slugifyName(value, nextYear));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim()) {
      setError('Enter your name to create your Lantern Sky.');
      return;
    }

    const resolvedSlug = (slug || slugifyName(ownerName, nextYear)).trim();
    if (!resolvedSlug) {
      setError('Please choose a valid sky link slug.');
      return;
    }

    const parsedDate = new Date(unlockAt);
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Please pick a valid unlock date and time.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const createdSky = await createSky({
        owner_name: ownerName,
        slug: resolvedSlug,
        unlock_at: parsedDate.toISOString(),
      });
      navigate(`/sky/${createdSky.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create your sky.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-[100dvh] w-full overflow-hidden">
      <SkyBackdrop />

      <div
        className={`relative z-20 mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col justify-between px-4 pb-28 sm:px-6 ${
          isSupabaseConfigured ? 'pt-10 sm:pt-14' : 'pt-14 sm:pt-16'
        }`}
      >
        <div>
          {/* Brand mark */}
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-[#0b0e24]/65 px-3.5 py-1.5 text-xs font-medium text-amber-200/90 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Lantern Sky</span>
          </div>

          <h1 className="font-display mt-5 text-4xl leading-[1.06] font-semibold tracking-tight text-[#fff7ea] sm:text-5xl">
            Gather wishes in a quiet night sky.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Create your own sky, invite friends to release glowing paper lanterns,
            and unseal every note together when your countdown arrives.
          </p>

          {/* Featured seeded demo sky (only shown when in mock mode) */}
          {!isSupabaseConfigured && (
            <Link
              to={`/sky/${SEEDED_TIMUR_SKY.slug}`}
              className="group mt-6 flex items-center justify-between gap-3 rounded-2xl border border-amber-300/30 bg-[#141432]/75 px-4 py-3.5 backdrop-blur-md transition-all hover:border-amber-300/60 hover:bg-[#1a1840]/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/18 text-amber-300 ring-1 ring-amber-300/30">
                  <Flame className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#fff7ea]">
                    Explore Timur&apos;s Lantern Sky
                  </p>
                  <p className="text-xs text-amber-100/75">
                    {SEEDED_TIMUR_LANTERNS.length} floating lanterns • Mock preview
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-amber-300 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}

          {/* Sky Creator form */}
          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-2xl border border-white/15 bg-[#0d1028]/82 p-5 shadow-[0_20px_50px_rgba(4,6,18,0.6)] backdrop-blur-md sm:p-6"
          >
            <h2 className="font-display text-2xl font-semibold text-[#fff7ea]">
              Create your sky
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Longer friendships naturally float higher in your night sky.
            </p>

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="owner-name"
                  className="block text-xs font-medium text-amber-100/85"
                >
                  Your name
                </label>
                <input
                  id="owner-name"
                  type="text"
                  maxLength={32}
                  placeholder="e.g. Timur"
                  value={ownerName}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isSubmitting}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#080a1c]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-300/70 focus:outline-none focus:ring-2 focus:ring-amber-300/25 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="unlock-at"
                  className="flex items-center gap-1.5 text-xs font-medium text-amber-100/85"
                >
                  <Calendar className="h-3.5 w-3.5 text-amber-300/80" />
                  <span>Unlock date &amp; time</span>
                </label>
                <input
                  id="unlock-at"
                  type="datetime-local"
                  value={unlockAt}
                  onChange={(e) => setUnlockAt(e.target.value)}
                  disabled={isSubmitting}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-[#080a1c]/90 px-3.5 py-2.5 text-sm text-white [color-scheme:dark] focus:border-amber-300/70 focus:outline-none focus:ring-2 focus:ring-amber-300/25 disabled:opacity-60"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Defaults to midnight Jan 1, {nextYear}. Secret notes stay locked until then.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="sky-slug"
                    className="block text-xs font-medium text-amber-100/85"
                  >
                    Custom link <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <span className="truncate font-mono text-[10px] text-amber-200/70">
                    /sky/{previewSlug}
                  </span>
                </div>
                <div className="mt-1 flex items-center rounded-xl border border-white/15 bg-[#080a1c]/90 px-3 focus-within:border-amber-300/70 focus-within:ring-2 focus-within:ring-amber-300/25">
                  <span className="text-xs text-slate-400">/sky/</span>
                  <input
                    id="sky-slug"
                    type="text"
                    maxLength={40}
                    placeholder={`timur-${nextYear}`}
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    disabled={isSubmitting}
                    className="w-full bg-transparent py-2.5 pl-1 text-sm text-white placeholder:text-slate-500 focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-300">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-3 text-sm font-semibold text-[#1a110a] shadow-[0_10px_28px_rgba(255,175,70,0.3)] transition-transform hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating Your Sky...</span>
                </>
              ) : (
                <>
                  <span>Create My Lantern Sky</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
