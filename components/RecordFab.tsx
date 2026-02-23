import Link from "next/link";

export function RecordFab() {
  return (
    <Link
      href="/record"
      className="nyx-interactive nyx-neon-btn-hot fixed bottom-6 right-6 z-40 flex h-16 w-16 animate-breathe items-center justify-center rounded-full text-xs font-semibold uppercase tracking-[0.2em]"
    >
      Hot
    </Link>
  );
}
