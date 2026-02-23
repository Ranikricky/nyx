"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const categoryOptions = ["all", "bar", "pub", "club", "dj", "karaoke", "comedy", "restaurant", "private party", "pool party"];
const sortOptions = ["trending", "nearest", "recent"];
const radiusOptions = [1000, 2000, 4000, 8000];

const toggles = [
  { key: "openNow", label: "Open now" },
  { key: "freeEntry", label: "Free entry" },
  { key: "trendingOnly", label: "Trending" },
  { key: "newOnly", label: "New" },
  { key: "socialMode", label: "Meet people" },
  { key: "experienceMode", label: "Experiences" },
  { key: "sparksMode", label: "Sparks vibe" }
] as const;

export function FilterBar() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(key, value);
    router.replace(`${pathname}?${next.toString()}` as never);
  };

  const toggleParam = (key: string) => {
    const current = params.get(key) === "true";
    setParam(key, String(!current));
  };

  const category = params.get("category") ?? "all";
  const sort = params.get("sort") ?? "trending";
  const radius = Number(params.get("radius") ?? 2000);

  return (
    <section className="nyx-card mb-4 p-4">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Live Near You</p>
          <h2 className="nyx-title text-lg">Scroll less. Arrive right.</h2>
        </div>
        <p className="rounded-full border border-neon/35 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-muted">
          City scoped
        </p>
      </div>

      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-2">
        {categoryOptions.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => setParam("category", entry)}
            className={`nyx-interactive nyx-chip whitespace-nowrap capitalize ${category === entry ? "nyx-chip-active" : ""}`}
          >
            {entry}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {radiusOptions.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => setParam("radius", String(entry))}
            className={`nyx-interactive nyx-chip ${radius === entry ? "nyx-chip-active" : ""}`}
          >
            {entry / 1000}km
          </button>
        ))}

        {sortOptions.map((entry) => (
          <button
            key={entry}
            type="button"
            onClick={() => setParam("sort", entry)}
            className={`nyx-interactive nyx-chip capitalize ${sort === entry ? "nyx-chip-active" : ""}`}
          >
            {entry}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {toggles.map((toggle) => {
          const active = params.get(toggle.key) === "true";
          return (
            <button
              key={toggle.key}
              type="button"
              onClick={() => toggleParam(toggle.key)}
              className={`nyx-interactive nyx-chip ${active ? "nyx-chip-active" : ""}`}
            >
              {toggle.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
