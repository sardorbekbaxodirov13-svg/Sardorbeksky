import { isSupabaseConfigured } from '../lib/supabase';

export function MockModeBanner() {
  if (isSupabaseConfigured) return null;

  return (
    <div
      role="status"
      className="fixed top-0 inset-x-0 z-50 flex items-center justify-center bg-amber-500/15 px-3 py-1 text-center text-[11px] font-medium text-amber-200 backdrop-blur-md border-b border-amber-300/20"
    >
      Mock mode — set <code className="mx-1 rounded bg-black/30 px-1 py-0.5 text-[10px]">VITE_SUPABASE_URL</code> &amp;{' '}
      <code className="mx-1 rounded bg-black/30 px-1 py-0.5 text-[10px]">VITE_SUPABASE_ANON_KEY</code> to connect Supabase
    </div>
  );
}
