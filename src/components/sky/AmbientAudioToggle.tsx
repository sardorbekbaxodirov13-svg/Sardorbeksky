import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { NightAmbientAudio } from '../../lib/ambientAudio';

export function AmbientAudioToggle() {
  const [isEnabled, setIsEnabled] = useState(false);
  const engineRef = useRef<NightAmbientAudio | null>(null);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleToggle = async () => {
    if (!engineRef.current) {
      engineRef.current = new NightAmbientAudio();
    }

    if (isEnabled) {
      engineRef.current.disable();
      setIsEnabled(false);
    } else {
      const started = await engineRef.current.enable();
      setIsEnabled(started);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      aria-pressed={isEnabled}
      aria-label={isEnabled ? 'Mute night sky ambience' : 'Unmute night sky ambience'}
      title={isEnabled ? 'Mute night ambience' : 'Play soft night chime ambience'}
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
        isEnabled
          ? 'border-amber-300/45 bg-amber-400/18 text-amber-200 hover:bg-amber-400/25'
          : 'border-white/15 bg-[#0a0d22]/70 text-slate-300 hover:border-amber-200/40 hover:text-amber-100'
      }`}
    >
      {isEnabled ? (
        <Volume2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
