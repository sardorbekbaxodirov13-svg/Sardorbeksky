import { useEffect, useRef } from 'react';
import { Loader2, Lock, Sparkles, X } from 'lucide-react';
import type { LanternMessage, PositionedLantern, Sky } from '../../types/sky';
import { formatLanternSubtitle, getInitials } from '../../lib/lanternLayout';

export type LanternMessageState =
  | { status: 'loading' }
  | { status: 'ok'; message: LanternMessage }
  | { status: 'sealed_by_rls' }
  | { status: 'error'; error: string };

interface LanternModalProps {
  item: PositionedLantern | null;
  sky: Sky;
  messageState: LanternMessageState | null;
  onClose: () => void;
}

export function LanternModal({
  item,
  sky,
  messageState,
  onClose,
}: LanternModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const lanternId = item?.lantern.id ?? null;

  useEffect(() => {
    if (lanternId) {
      closeBtnRef.current?.focus();
    }
  }, [lanternId]);

  useEffect(() => {
    if (!item) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const { lantern } = item;
  const subtitle = formatLanternSubtitle(lantern);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#050714]/78 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lantern-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Warm parchment card */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#dfcba6]/80 bg-[#f9f0de] p-6 text-[#241914] shadow-[0_24px_64px_rgba(0,0,0,0.65)]">
        {/* Subtle parchment edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(255, 224, 156, 0.35) 0%, transparent 65%)',
          }}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {lantern.avatar_url ? (
              <img
                src={lantern.avatar_url}
                alt=""
                className="h-10 w-10 rounded-full object-cover ring-1 ring-[#6d4c32]/25"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ecd4ad] text-sm font-bold text-[#6c3f18] ring-1 ring-[#b98b55]/30">
                {getInitials(lantern.sender_name)}
              </div>
            )}
            <div>
              <h2
                id="lantern-modal-title"
                className="font-display text-2xl leading-tight font-semibold text-[#231814]"
              >
                {lantern.sender_name}
              </h2>
              <p className="text-xs font-medium text-[#7b5d44]">{subtitle}</p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lantern note"
            className="rounded-lg p-1.5 text-[#6f5746] transition-colors hover:bg-[#241914]/10 hover:text-[#241914] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a86a2d]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative mt-5 border-t border-[#d8c19a]/70 pt-4">
          {!messageState || messageState.status === 'loading' ? (
            <div className="flex flex-col items-center justify-center py-8 text-center text-[#7c614b]">
              <Loader2 className="h-5 w-5 animate-spin text-[#b4742a]" />
              <p className="mt-2 text-xs font-medium">Unsealing lantern note...</p>
            </div>
          ) : messageState.status === 'ok' ? (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#9a622a] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Note for {sky.owner_name}</span>
              </div>
              <p className="font-display whitespace-pre-wrap text-[21px] leading-relaxed text-[#241914]">
                &ldquo;{messageState.message.body}&rdquo;
              </p>
            </div>
          ) : messageState.status === 'sealed_by_rls' ? (
            <div className="rounded-xl border border-[#dcc399] bg-[#f2e4c9] p-4 text-center">
              <Lock className="mx-auto h-5 w-5 text-[#9a622a]" />
              <p className="mt-2 text-sm font-semibold text-[#2d1f17]">
                Still sealed by the server clock
              </p>
              <p className="mt-1 text-xs text-[#6f5746]">
                This lantern&apos;s message isn&apos;t readable yet. Try opening it again in a moment.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-rose-300/70 bg-rose-50/90 p-4 text-center">
              <p className="text-xs font-medium text-rose-800">
                {messageState.error}
              </p>
            </div>
          )}
        </div>

        <div className="relative mt-5 flex items-center justify-between border-t border-[#d8c19a]/60 pt-3 text-[11px] font-medium text-[#7b5d44]">
          <span>
            {lantern.years_known} {lantern.years_known === 1 ? 'year' : 'years'} known
          </span>
          <span className="capitalize">{lantern.color_variant} lantern</span>
        </div>
      </div>
    </div>
  );
}
