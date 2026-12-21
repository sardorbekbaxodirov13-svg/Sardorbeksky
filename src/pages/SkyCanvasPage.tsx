import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Loader2,
  Lock,
  Plus,
  Send,
  Share2,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { SkyBackdrop } from '../components/sky/SkyBackdrop';
import { AmbientAudioToggle } from '../components/sky/AmbientAudioToggle';
import { LanternItem } from '../components/sky/LanternItem';
import {
  LanternModal,
  type LanternMessageState,
} from '../components/sky/LanternModal';
import { LightLanternSheet } from '../components/sky/LightLanternSheet';
import {
  fetchSkyBySlug,
  fetchUnlockedLanternMessage,
  releaseLantern,
} from '../lib/skyApi';
import { isSupabaseConfigured } from '../lib/supabase';
import { layoutLanterns } from '../lib/lanternLayout';
import type {
  Lantern,
  LanternColorVariant,
  PositionedLantern,
  Sky,
} from '../types/sky';

interface CountdownParts {
  isUnlocked: boolean;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function computeCountdown(unlockAtIso: string, nowMs: number): CountdownParts {
  const target = new Date(unlockAtIso).getTime();
  if (Number.isNaN(target) || nowMs >= target) {
    return {
      isUnlocked: true,
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
    };
  }

  const totalSeconds = Math.floor((target - nowMs) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isUnlocked: false,
    days: pad2(days),
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
  };
}

function formatUnlockDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

interface ToastState {
  kind: 'share' | 'released' | 'locked';
  title: string;
  subtitle?: string;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea fallback
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function SkyCanvasPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [sky, setSky] = useState<Sky | null>(null);
  const [lanterns, setLanterns] = useState<Lantern[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 390
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedLantern, setSelectedLantern] = useState<PositionedLantern | null>(null);
  const [messageState, setMessageState] = useState<LanternMessageState | null>(null);
  const [isReleaseDrawerOpen, setIsReleaseDrawerOpen] = useState(false);
  const [risingLanternId, setRisingLanternId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const riseTimerRef = useRef<number | null>(null);

  const loadSky = useCallback(async () => {
    if (!slug.trim()) {
      setSky(null);
      setLanterns([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    setSelectedLantern(null);
    setMessageState(null);

    try {
      const data = await fetchSkyBySlug(slug);
      if (!data) {
        setSky(null);
        setLanterns([]);
      } else {
        setSky(data.sky);
        setLanterns(data.lanterns);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load this sky.');
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadSky();
  }, [loadSky]);

  // Dynamic document title per sky room
  useEffect(() => {
    if (sky) {
      document.title = `${sky.owner_name}'s Lantern Sky — Release a Wish`;
    } else if (!isLoading && !loadError) {
      document.title = 'Sky Not Found — Lantern Sky';
    } else {
      document.title = 'Lantern Sky — Release Wishes Into the Night';
    }
  }, [sky, isLoading, loadError]);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Live 1-second countdown ticker
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (riseTimerRef.current) window.clearTimeout(riseTimerRef.current);
    };
  }, []);

  const showToast = useCallback((next: ToastState, durationMs = 5500) => {
    setToast(next);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, durationMs);
  }, []);

  const positionedLanterns = useMemo(
    () => layoutLanterns(lanterns, viewportWidth),
    [lanterns, viewportWidth]
  );

  const uniqueFriendsCount = useMemo(() => {
    const names = new Set(
      lanterns.map((l) => l.sender_name.trim().toLowerCase()).filter(Boolean)
    );
    return names.size;
  }, [lanterns]);

  const countdown = useMemo(
    () =>
      sky
        ? computeCountdown(sky.unlock_at, nowMs)
        : computeCountdown(new Date(0).toISOString(), nowMs),
    [sky, nowMs]
  );

  const isLocked = !countdown.isUnlocked;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const telegramShareHref = useMemo(() => {
    if (!sky) return 'https://t.me/share/url';
    const text = `Release a glowing paper lantern into ${sky.owner_name}'s Lantern Sky ✨`;
    return `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(text)}`;
  }, [sky, shareUrl]);

  const handleShare = useCallback(async () => {
    const copied = await copyTextToClipboard(shareUrl);
    showToast(
      {
        kind: 'share',
        title: copied ? 'Sky link copied!' : 'Ready to share this sky',
        subtitle: 'Invite friends to release a lantern',
      },
      6000
    );
  }, [shareUrl, showToast]);

  /**
   * Clicking a locked lantern shows a toast stating when it unlocks and
   * NEVER queries `lantern_messages`. Once unlocked, opens the parchment modal
   * and fetches `body` from `lantern_messages`.
   */
  const handleSelectLantern = useCallback(
    async (item: PositionedLantern) => {
      if (!sky) return;
      const unlockAtMs = new Date(sky.unlock_at).getTime();

      if (!Number.isNaN(unlockAtMs) && Date.now() < unlockAtMs) {
        showToast(
          {
            kind: 'locked',
            title: `${item.lantern.sender_name}'s lantern is sealed`,
            subtitle: `Unlocks on ${formatUnlockDate(sky.unlock_at)}`,
          },
          4500
        );
        return;
      }

      setSelectedLantern(item);
      setMessageState({ status: 'loading' });

      const result = await fetchUnlockedLanternMessage(item.lantern.id, sky.slug);
      if (result.status === 'ok' && result.message) {
        setMessageState({ status: 'ok', message: result.message });
      } else if (result.status === 'sealed_by_rls') {
        setMessageState({ status: 'sealed_by_rls' });
      } else {
        setMessageState({
          status: 'error',
          error: result.error ?? 'Could not read this lantern note.',
        });
      }
    },
    [sky, showToast]
  );

  const handleAddLantern = useCallback(
    async (payload: {
      sender_name: string;
      relationship_label: string;
      years_known: number;
      color_variant: LanternColorVariant;
      body: string;
    }) => {
      if (!sky) return;

      const created = await releaseLantern({
        sky_id: sky.id,
        sky_slug: sky.slug,
        sender_name: payload.sender_name,
        relationship_label: payload.relationship_label,
        years_known: payload.years_known,
        color_variant: payload.color_variant,
        body: payload.body,
        existingLanternCount: lanterns.length,
      });

      setLanterns((prev) => [...prev, created]);
      setRisingLanternId(created.id);

      if (riseTimerRef.current) window.clearTimeout(riseTimerRef.current);
      riseTimerRef.current = window.setTimeout(() => {
        setRisingLanternId(null);
      }, 2100);

      showToast(
        {
          kind: 'released',
          title: 'Your lantern is rising into the sky',
          subtitle: `Sealed for ${sky.owner_name} until ${formatUnlockDate(sky.unlock_at)}`,
        },
        4500
      );
    },
    [sky, lanterns.length, showToast]
  );

  if (isLoading) {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 text-center">
        <SkyBackdrop />
        <div
          role="status"
          aria-busy="true"
          className="relative z-20 flex flex-col items-center rounded-2xl border border-white/12 bg-[#0c0f26]/75 px-6 py-5 backdrop-blur-md"
        >
          <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
          <p className="mt-2.5 text-sm font-medium text-amber-100">
            Looking up into the night sky...
          </p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 text-center">
        <SkyBackdrop />
        <div className="relative z-20 max-w-sm rounded-2xl border border-rose-300/25 bg-[#0e1128]/88 p-6 backdrop-blur-md">
          <h1 className="font-display text-2xl font-semibold text-[#fff7ea]">
            Could not load this sky
          </h1>
          <p className="mt-2 text-xs text-rose-200/90">{loadError}</p>
          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              onClick={() => void loadSky()}
              className="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-[#1a110a] transition-colors hover:bg-amber-300"
            >
              Try again
            </button>
            <Link
              to="/"
              className="flex-1 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!sky) {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 text-center">
        <SkyBackdrop />
        <div className="relative z-20 max-w-sm rounded-2xl border border-white/15 bg-[#0e1128]/85 p-6 backdrop-blur-md">
          <h1 className="font-display text-3xl font-semibold text-[#fff7ea]">
            Sky not found
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            We couldn&apos;t find a sky at{' '}
            <span className="font-mono text-amber-200">/sky/{slug}</span>.
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              to="/"
              className="rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-[#1a110a] transition-colors hover:bg-amber-300"
            >
              Create a new Lantern Sky
            </Link>
            {!isSupabaseConfigured && (
              <Link
                to="/sky/timur-2027"
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
              >
                Visit Timur&apos;s Lantern Sky (Mock)
              </Link>
            )}
          </div>
        </div>
      </main>
    );
  }

  const lanternCount = lanterns.length;

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden">
      {/* Full-bleed 2D night-sky scene */}
      <SkyBackdrop />

      {/* Top HUD pill */}
      <header
        className={`pointer-events-none absolute inset-x-0 z-30 flex items-start justify-center px-3 sm:px-6 ${
          isSupabaseConfigured
            ? 'top-0 pt-[max(0.75rem,env(safe-area-inset-top))] sm:pt-4'
            : 'top-7 pt-2 sm:top-7'
        }`}
      >
        <div className="pointer-events-auto flex w-full max-w-2xl items-center gap-2">
          <Link
            to="/"
            aria-label="Back to home"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0a0d22]/70 text-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors hover:border-amber-200/40 hover:text-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-2xl border border-amber-200/18 bg-[#0a0d22]/72 px-3.5 py-2 shadow-[0_12px_32px_rgba(4,6,18,0.45)] backdrop-blur-md sm:rounded-full sm:px-5 sm:py-2.5">
            {/* Title + live counters */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display truncate text-lg leading-none font-semibold tracking-wide text-[#fff7ea] sm:text-xl">
                  {sky.owner_name}&apos;s Lantern Sky
                </h1>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${
                    isLocked
                      ? 'border-amber-300/30 bg-amber-400/12 text-amber-200'
                      : 'border-emerald-300/35 bg-emerald-400/15 text-emerald-200'
                  }`}
                >
                  {isLocked ? (
                    <>
                      <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>Locked</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>Unlocked</span>
                    </>
                  )}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-slate-300/90 tabular-nums">
                {lanternCount} {lanternCount === 1 ? 'Lantern' : 'Lanterns'} Floating{' '}
                <span aria-hidden="true" className="mx-1 text-amber-200/45">
                  •
                </span>
                {uniqueFriendsCount} {uniqueFriendsCount === 1 ? 'Friend' : 'Friends'}
              </p>
            </div>

            {/* Live DD : HH : MM : SS countdown */}
            <div
              aria-label={
                countdown.isUnlocked
                  ? 'Sky unlocked'
                  : `Countdown: ${countdown.days} days, ${countdown.hours} hours, ${countdown.minutes} minutes, ${countdown.seconds} seconds`
              }
              className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#07091a]/80 px-2.5 py-1 text-xs font-semibold text-amber-200 tabular-nums sm:rounded-full sm:px-3"
            >
              {countdown.isUnlocked ? (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Now</span>
                </span>
              ) : (
                <>
                  <span className="flex flex-col items-center leading-none">
                    <span>{countdown.days}</span>
                    <span className="mt-0.5 text-[8px] font-medium tracking-wider text-slate-400 uppercase">
                      d
                    </span>
                  </span>
                  <span className="pb-2 text-amber-300/55">:</span>
                  <span className="flex flex-col items-center leading-none">
                    <span>{countdown.hours}</span>
                    <span className="mt-0.5 text-[8px] font-medium tracking-wider text-slate-400 uppercase">
                      h
                    </span>
                  </span>
                  <span className="pb-2 text-amber-300/55">:</span>
                  <span className="flex flex-col items-center leading-none">
                    <span>{countdown.minutes}</span>
                    <span className="mt-0.5 text-[8px] font-medium tracking-wider text-slate-400 uppercase">
                      m
                    </span>
                  </span>
                  <span className="pb-2 text-amber-300/55">:</span>
                  <span className="flex flex-col items-center leading-none">
                    <span className="text-amber-300">{countdown.seconds}</span>
                    <span className="mt-0.5 text-[8px] font-medium tracking-wider text-slate-400 uppercase">
                      s
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Mute / unmute Web Audio ambient night chime toggle */}
          <AmbientAudioToggle />
        </div>
      </header>

      {/* Floating lanterns field */}
      <section
        aria-label={`Floating lanterns in ${sky.owner_name}'s sky`}
        className="relative z-20 h-full w-full"
      >
        {positionedLanterns.length === 0 ? (
          <div className="flex h-full items-center justify-center px-6 pb-24 text-center">
            <div className="max-w-xs rounded-2xl border border-white/12 bg-[#0b0e24]/70 p-5 backdrop-blur-md">
              <p className="font-display text-2xl font-semibold text-[#fff7ea]">
                The night sky awaits
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                No lanterns have been released yet. Be the first to release one for{' '}
                {sky.owner_name}.
              </p>
            </div>
          </div>
        ) : (
          positionedLanterns.map((item) => (
            <LanternItem
              key={item.lantern.id}
              item={item}
              isLocked={isLocked}
              isRising={item.lantern.id === risingLanternId}
              onSelect={(selected) => void handleSelectLantern(selected)}
            />
          ))
        )}
      </section>

      {/* Toast / popover notification (Locked lantern, Share link + Telegram, or Lantern released) */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="toast-enter pointer-events-auto fixed inset-x-0 bottom-[106px] z-40 mx-auto flex w-[calc(100%-1.5rem)] max-w-md items-center justify-between gap-3 rounded-2xl border border-amber-200/25 bg-[#12142b]/95 px-4 py-3 text-left shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur-md sm:bottom-[114px]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ${
                toast.kind === 'share'
                  ? 'bg-emerald-400/15 text-emerald-300 ring-emerald-300/30'
                  : toast.kind === 'locked'
                    ? 'bg-amber-400/15 text-amber-300 ring-amber-300/30'
                    : 'bg-amber-400/15 text-amber-300 ring-amber-300/30'
              }`}
            >
              {toast.kind === 'share' ? (
                <Check className="h-4 w-4" />
              ) : toast.kind === 'locked' ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#fff7ea] sm:text-sm">
                {toast.title}
              </p>
              {toast.subtitle && (
                <p className="truncate text-[11px] text-slate-300">{toast.subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {toast.kind === 'share' && (
              <a
                href={telegramShareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2AABEE] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-transform hover:brightness-110 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <Send className="h-3 w-3" />
                <span>Telegram</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom sticky dock action bar */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center px-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:pb-5">
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsReleaseDrawerOpen(true)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 via-amber-400 to-orange-400 px-4 py-3 text-sm font-semibold text-[#1a110a] shadow-[0_10px_28px_rgba(255,175,70,0.38)] transition-transform hover:brightness-105 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Release Your Lantern</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#0d1024]/82 px-4 py-3 text-sm font-medium text-amber-100 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:border-amber-200/45 hover:bg-[#171a36]/90 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Share2 className="h-4 w-4 text-amber-200" />
            <span>Share Sky Link</span>
          </button>
        </div>

        <p className="mt-2 text-center text-[11px] font-medium text-amber-100/75 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
          Write a secret note. It unlocks when the countdown ends.
        </p>
      </footer>

      {/* Unlocked parchment modal reading `body` from `lantern_messages` */}
      <LanternModal
        item={selectedLantern}
        sky={sky}
        messageState={messageState}
        onClose={() => {
          setSelectedLantern(null);
          setMessageState(null);
        }}
      />

      {/* Release Lantern modal/drawer */}
      <LightLanternSheet
        isOpen={isReleaseDrawerOpen}
        ownerName={sky.owner_name}
        onClose={() => setIsReleaseDrawerOpen(false)}
        onSubmit={handleAddLantern}
      />
    </main>
  );
}
