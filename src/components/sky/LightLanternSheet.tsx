import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Flame, Loader2, X } from 'lucide-react';
import type { LanternColorVariant } from '../../types/sky';

interface LightLanternSheetProps {
  isOpen: boolean;
  ownerName: string;
  onClose: () => void;
  onSubmit: (payload: {
    sender_name: string;
    relationship_label: string;
    years_known: number;
    color_variant: LanternColorVariant;
    body: string;
  }) => Promise<void>;
}

const MAX_MESSAGE_CHARS = 500;

const RELATIONSHIP_CHIPS = ['Best Friend', 'School', 'University', 'Family'] as const;

const COLOR_OPTIONS: {
  value: Extract<LanternColorVariant, 'amber' | 'peach' | 'gold'>;
  label: string;
  swatch: string;
  glow: string;
}[] = [
  {
    value: 'amber',
    label: 'Amber',
    swatch: 'linear-gradient(180deg, #ff9d47 0%, #ffe69c 100%)',
    glow: 'rgba(255, 174, 76, 0.45)',
  },
  {
    value: 'peach',
    label: 'Peach',
    swatch: 'linear-gradient(180deg, #f28761 0%, #ffe9c7 100%)',
    glow: 'rgba(242, 135, 97, 0.45)',
  },
  {
    value: 'gold',
    label: 'Gold',
    swatch: 'linear-gradient(180deg, #f0b840 0%, #fff4c4 100%)',
    glow: 'rgba(240, 184, 64, 0.45)',
  },
];

export function LightLanternSheet({
  isOpen,
  ownerName,
  onClose,
  onSubmit,
}: LightLanternSheetProps) {
  const [senderName, setSenderName] = useState('');
  const [relationship, setRelationship] = useState('Best Friend');
  const [yearsKnown, setYearsKnown] = useState(5);
  const [colorVariant, setColorVariant] = useState<'amber' | 'peach' | 'gold'>('amber');
  const [body, setBody] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      nameInputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!senderName.trim()) {
      setError('Please enter your name so your paper tag has a signature.');
      return;
    }
    if (!body.trim()) {
      setError(`Write a secret note for ${ownerName} before releasing.`);
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        sender_name: senderName,
        relationship_label: relationship,
        years_known: yearsKnown,
        color_variant: colorVariant,
        body: body.slice(0, MAX_MESSAGE_CHARS),
      });
      setSenderName('');
      setBody('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not release your lantern.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#050714]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="release-lantern-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-amber-200/20 bg-[#12142b]/95 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-[#f6efe4] shadow-[0_24px_64px_rgba(0,0,0,0.7)] sm:rounded-2xl sm:p-6"
      >
        {/* Mobile drawer handle */}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20 sm:hidden"
        />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="release-lantern-title"
              className="font-display text-2xl font-semibold text-[#fff7ea]"
            >
              Release Your Lantern
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Write a secret note for {ownerName}. It stays sealed until the sky opens.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close release lantern drawer"
            className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Sender name */}
          <div>
            <label htmlFor="lantern-sender" className="block text-xs font-medium text-amber-100/85">
              Your name
            </label>
            <input
              ref={nameInputRef}
              id="lantern-sender"
              type="text"
              maxLength={32}
              placeholder="e.g. Malika"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#0a0c1e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-300/70 focus:outline-none focus:ring-2 focus:ring-amber-300/25"
            />
          </div>

          {/* Relationship label + quick chips */}
          <div>
            <label htmlFor="lantern-rel" className="block text-xs font-medium text-amber-100/85">
              How you know {ownerName}
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {RELATIONSHIP_CHIPS.map((chip) => {
                const active = relationship.trim().toLowerCase() === chip.toLowerCase();
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setRelationship(chip)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'border-amber-300/70 bg-amber-300/20 text-amber-100'
                        : 'border-white/12 bg-[#0a0c1e] text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
            <input
              id="lantern-rel"
              type="text"
              maxLength={28}
              placeholder="Or type a custom label..."
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-[#0a0c1e] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-300/70 focus:outline-none focus:ring-2 focus:ring-amber-300/25"
            />
          </div>

          {/* Years known slider (0-15) */}
          <div className="rounded-xl border border-white/10 bg-[#0a0c1e]/75 px-3.5 py-3">
            <label
              htmlFor="lantern-years"
              className="flex items-center justify-between text-xs font-medium text-amber-100/85"
            >
              <span>Years known</span>
              <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                {yearsKnown} {yearsKnown === 1 ? 'yr' : 'yrs'}
              </span>
            </label>
            <input
              id="lantern-years"
              type="range"
              min={0}
              max={15}
              step={1}
              value={yearsKnown}
              onChange={(e) => setYearsKnown(Number(e.target.value))}
              className="mt-2.5 w-full accent-amber-400"
            />
            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
              <span>0 yrs • Near the dock</span>
              <span>15 yrs • High in the sky</span>
            </div>
          </div>

          {/* Lantern color variant (amber, peach, gold) */}
          <div>
            <span className="block text-xs font-medium text-amber-100/85">Lantern glow</span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {COLOR_OPTIONS.map((opt) => {
                const selected = colorVariant === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setColorVariant(opt.value)}
                    aria-pressed={selected}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                      selected
                        ? 'border-amber-300/75 bg-amber-300/15 text-amber-100'
                        : 'border-white/12 bg-[#0a0c1e] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full"
                      style={{
                        background: opt.swatch,
                        boxShadow: selected ? `0 0 10px ${opt.glow}` : undefined,
                      }}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message textarea (max 500 chars) */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="lantern-body" className="block text-xs font-medium text-amber-100/85">
                Secret message
              </label>
              <span
                className={`text-[11px] tabular-nums ${
                  body.length >= MAX_MESSAGE_CHARS - 30 ? 'text-amber-300' : 'text-slate-400'
                }`}
              >
                {body.length} / {MAX_MESSAGE_CHARS}
              </span>
            </div>
            <textarea
              id="lantern-body"
              rows={3}
              maxLength={MAX_MESSAGE_CHARS}
              placeholder={`Write a wish or memory for ${ownerName}...`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full resize-none rounded-xl border border-white/15 bg-[#0a0c1e] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-300/70 focus:outline-none focus:ring-2 focus:ring-amber-300/25"
            />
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
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-400 to-orange-400 px-4 py-3 text-sm font-semibold text-[#1a110a] shadow-[0_10px_28px_rgba(255,179,71,0.34)] transition-transform hover:brightness-105 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Releasing Lantern...</span>
            </>
          ) : (
            <>
              <Flame className="h-4 w-4" />
              <span>Release Lantern Into the Sky</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
