import Link from "next/link";
import { LazyVenueMap } from "@/components/map/LazyVenueMap";
import { demoVenues } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import { getLaunchCity } from "@/lib/server/city";
import type { Venue } from "@/lib/domain/types";

export default async function SearchPage() {
  const city = await getLaunchCity();
  if (!city) {
    return <div className="nyx-card p-6">No active city found.</div>;
  }

  const venues = isOfflineDemoMode()
    ? demoVenues
    : (((await createClient()
        .from("venues")
        .select("id,city_id,name,category,address,lat,lng,price_for_two,cover_charge,instagram,website,phone,opening_hours,verified")
        .eq("city_id", city.id)
        .order("verified", { ascending: false })
        .order("name", { ascending: true })
        .limit(100)).data as Venue[]) ?? []);

  return (
    <section className="space-y-4">
      <div className="nyx-card p-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Radar</p>
        <h1 className="nyx-title mt-1 text-3xl">Live zones across {city.name}</h1>
        <p className="mt-2 text-sm text-muted">Find active pockets, tap a venue, decide fast.</p>
      </div>

      <LazyVenueMap center={[city.lng_center, city.lat_center]} venues={venues} />

      <div className="grid gap-3 md:grid-cols-2">
        {venues.map((venue) => (
          <Link key={venue.id} href={`/venue/${venue.id}`} className="nyx-card nyx-interactive p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">{venue.category}</p>
              {venue.verified ? (
                <span className="rounded-full border border-neon/40 bg-white/70 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-neon">
                  Verified
                </span>
              ) : null}
            </div>
            <h2 className="nyx-title mt-1 text-xl">{venue.name}</h2>
            <p className="mt-1 text-sm text-muted">{venue.address}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="nyx-panel px-2 py-1">₹{venue.price_for_two ?? "n/a"} for two</span>
              <span className="nyx-panel px-2 py-1">Cover ₹{venue.cover_charge ?? 0}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
