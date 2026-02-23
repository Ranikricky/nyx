"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CityGate } from "@/components/CityGate";
import { FilterBar } from "@/components/FilterBar";
import { RecordFab } from "@/components/RecordFab";
import { FeedList } from "@/components/feed/FeedList";
import type { City, FeedClip } from "@/lib/domain/types";
import { env } from "@/lib/config/env";
import { isInsideCityRadius } from "@/lib/domain/geo";

export function HomeFeed({ city }: { city: City }) {
  const searchParams = useSearchParams();
  const [clips, setClips] = useState<FeedClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [insideLaunchCity, setInsideLaunchCity] = useState(true);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoords({ lat, lng });
        setInsideLaunchCity(
          isInsideCityRadius(city.lat_center, city.lng_center, city.radius_km, lat, lng, env.NYX_CITY_GATE_BUFFER_KM)
        );
      },
      () => {
        setCoords({ lat: city.lat_center, lng: city.lng_center });
      },
      { enableHighAccuracy: true, maximumAge: 20_000, timeout: 10_000 }
    );
  }, [city]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set("cityId", city.id);
    params.set("sort", searchParams.get("sort") ?? "trending");
    params.set("category", searchParams.get("category") ?? "all");
    params.set("radius", searchParams.get("radius") ?? "2000");
    params.set("openNow", searchParams.get("openNow") ?? "false");
    params.set("freeEntry", searchParams.get("freeEntry") ?? "false");
    params.set("trendingOnly", searchParams.get("trendingOnly") ?? "false");
    params.set("newOnly", searchParams.get("newOnly") ?? "false");
    params.set("socialMode", searchParams.get("socialMode") ?? "false");
    params.set("experienceMode", searchParams.get("experienceMode") ?? "false");
    params.set("sparksMode", searchParams.get("sparksMode") ?? "false");
    if (coords) {
      params.set("lat", String(coords.lat));
      params.set("lng", String(coords.lng));
    }
    return params.toString();
  }, [city.id, coords, searchParams]);

  useEffect(() => {
    const run = async () => {
      setLoading(true);
      const response = await fetch(`/api/feed?${query}`, { cache: "no-store" });
      const json = (await response.json()) as { clips: FeedClip[] };
      setClips(json.clips ?? []);
      setLoading(false);
    };
    void run();
  }, [query]);

  if (!insideLaunchCity) return <CityGate />;

  const topMove = clips[0];
  const topPath = clips.slice(0, 3).map((clip) => clip.venue_name ?? "Area pulse");
  const partyClip = clips.find((clip) => clip.party_id);

  return (
    <section>
      <div className="nyx-card mb-4 p-4 md:p-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">After Dark in {city.name}</p>
        <h1 className="nyx-title mt-1 text-3xl leading-tight md:text-4xl">Where should I go right now?</h1>
        <p className="mt-2 text-sm text-muted">
          Top move: <span className="font-semibold text-ink">{topMove?.venue_name ?? "Finding live options..."}</span>
        </p>
      </div>

      <section className="nyx-card mb-4 p-3">
        <div className="hide-scrollbar flex gap-2 overflow-x-auto">
          <Link href="/record" className="nyx-interactive nyx-neon-btn-hot rounded-full px-4 py-2 text-xs font-semibold">
            Post Pulse
          </Link>
          <Link href="/search" className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs text-ink">
            Open Radar
          </Link>
          {topMove?.venue_id ? (
            <Link href={`/venue/${topMove.venue_id}`} className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs text-ink">
              Open Top Venue
            </Link>
          ) : null}
          {partyClip?.party_id ? (
            <Link href={`/party/${partyClip.party_id}`} className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs text-ink">
              Private Party
            </Link>
          ) : null}
        </div>
        <p className="mt-2 px-1 text-xs text-muted">
          Path: {topPath[0] ?? "—"} {topPath[1] ? `→ ${topPath[1]}` : ""} {topPath[2] ? `→ ${topPath[2]}` : ""}
        </p>
      </section>

      <FilterBar />
      <FeedList clips={clips} loading={loading} />
      <RecordFab />
    </section>
  );
}
