import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { NyxBrand } from "@/components/brand/NyxBrand";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import "./globals.css";

export const metadata: Metadata = {
  title: "NYX | Where should I go right now?",
  description: "Real-time nightlife radar for Gurgaon",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NYX"
  },
  formatDetection: {
    telephone: false
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#120614"
};

const navItems = [
  { href: "/", label: "Live" },
  { href: "/search", label: "Radar" },
  { href: "/record", label: "Capture" },
  { href: "/safety", label: "Safety" }
] as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const demoMode = isOfflineDemoMode();

  return (
    <html lang="en">
      <body>
        <div className="nyx-grid-glow" />
        <div className="nyx-goddess-aura" />
        <main className="nyx-shell relative z-10">
          <header className="nyx-card mb-4 flex items-center justify-between px-4 py-3 md:px-6">
            <NyxBrand />

            <div className="flex max-w-[75%] items-center gap-2">
              {demoMode ? (
                <span className="rounded-full border border-neon/50 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-neon">
                  Demo Mode
                </span>
              ) : null}
              <nav className="hide-scrollbar flex items-center gap-2 overflow-x-auto py-1 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nyx-interactive rounded-full px-4 py-2 ${
                    item.href === "/record"
                      ? "nyx-neon-btn-hot"
                      : "border border-white/30 bg-white/10 text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              </nav>
            </div>
          </header>
          {children}
        </main>
      </body>
    </html>
  );
}
