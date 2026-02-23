import Link from "next/link";

interface NyxBrandProps {
  compact?: boolean;
  withTagline?: boolean;
}

export function NyxBrand({ compact = false, withTagline = true }: NyxBrandProps) {
  const iconSize = compact ? "h-10 w-10" : "h-12 w-12";
  const glyphSize = compact ? "h-7 w-7" : "h-8 w-8";
  return (
    <Link href="/" className="group inline-flex items-center gap-2">
      <span
        className={`relative inline-flex ${iconSize} items-center justify-center rounded-full border border-neon/65 bg-black/35 text-xs font-semibold text-neon shadow-[0_0_22px_rgba(255,0,127,.45)] group-hover:shadow-neon`}
      >
        <svg viewBox="0 0 32 32" className={glyphSize} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="nyxGoddess" x1="8" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FF007F" />
              <stop offset="1" stopColor="#FF79C9" />
            </linearGradient>
            <linearGradient id="nyxHair" x1="10" y1="6" x2="23" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFF7FC" />
              <stop offset="1" stopColor="#FFD5EA" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14" fill="rgba(255,255,255,0.1)" />
          <path d="M22.3 7.1a8.9 8.9 0 1 0 0 17.8 7.1 7.1 0 1 1 0-17.8Z" fill="url(#nyxGoddess)" opacity=".9" />
          <path
            d="M11.2 20.5c-.2-3.9 2-8.2 5.6-9.8 2.3 1.1 4.4 3.2 5 5.8-1.3 2.9-4.4 4.8-7.6 4.8-1 0-2-.3-3-.8Z"
            fill="url(#nyxHair)"
            opacity=".96"
          />
          <path d="M15 14.7c1.7-.3 3.4.6 4.2 2.1-.5 2-2.2 3.6-4.2 4-.8-.4-1.3-1.1-1.6-1.9.2-1.7.6-2.9 1.6-4.2Z" fill="#120915" opacity=".78" />
          <path d="M16.9 5.3 17.5 6.8h1.7l-1.3 1 .5 1.5-1.5-.8-1.5.8.5-1.5-1.3-1h1.7l.7-1.5Z" fill="#FFF7FC" />
          <path
            d="M12 23.7c2.8 1.1 6.1.8 8.5-1-1.2 2.3-3.8 3.7-6.4 3.5-1.2-.2-2.5-.9-3.2-2.1.4-.3.7-.4 1.1-.4Z"
            fill="#FFDFF0"
            opacity=".9"
          />
        </svg>
      </span>
      <span>
        <span className="nyx-wordmark block leading-none text-ink" style={{ fontSize: compact ? "1.26rem" : "1.82rem" }}>
          NYX
        </span>
        {withTagline ? (
          <span className="block text-[11px] uppercase tracking-[0.26em] text-muted">
            {compact ? "Night Signal" : "Night Command"}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
