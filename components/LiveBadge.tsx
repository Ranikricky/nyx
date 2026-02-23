export function LiveBadge() {
  return (
    <span className="inline-flex animate-pulseSoft items-center gap-1 rounded-full border border-neon/70 bg-white/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_0_16px_rgba(255,0,127,.45)]">
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-neon" /> LIVE
    </span>
  );
}
