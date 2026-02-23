import Link from "next/link";

export function Header() {
  return (
    <header className="mb-4 flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">NYX</h1>
        <p className="text-sm text-muted">The Night, Live.</p>
      </div>
      <nav className="flex items-center gap-3">
        <Link
          href="/record"
          className="nyx-interactive rounded-full bg-neon px-4 py-2 text-sm font-medium text-white shadow-neon"
        >
          Record
        </Link>
      </nav>
    </header>
  );
}
