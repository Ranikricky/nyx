import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { FeedList } from "@/components/feed/FeedList";
import { demoFeedClips, demoVenues } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { instagramProfileUrl } from "@/lib/security/links";
import { createClient } from "@/lib/supabase/server";
import { resolveVideoUrl } from "@/lib/server/media";
import type { FeedClip, Venue } from "@/lib/domain/types";

type ClipJoinRow = {
  id: string;
  city_id: string;
  venue_id: string | null;
  event_id: string | null;
  party_id: string | null;
  created_at: string;
  visibility_until: string;
  duration_sec: number;
  tags: string[] | null;
  crowd_level: "low" | "med" | "high";
  genre: string | null;
  video_path: string;
  users_profile: { name: string; instagram_handle: string; verified_badge: boolean; trust_score: number } | null;
  venues: { name: string; category: string } | null;
};

function VenueHero({ venue, liveState }: { venue: Venue; liveState: boolean }) {
  return (
    <div className="nyx-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{venue.category}</p>
          <h1 className="nyx-title mt-1 text-3xl">{venue.name}</h1>
          <p className="mt-1 text-sm text-muted">{venue.address}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.16em] ${liveState ? "border border-neon/45 bg-white/70 text-neon" : "border border-muted/30 bg-white/60 text-muted"}`}>
          {liveState ? "Active now" : "Inactive"}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="nyx-panel px-2 py-1">₹{venue.price_for_two ?? "n/a"} for two</span>
        <span className="nyx-panel px-2 py-1">Cover ₹{venue.cover_charge ?? 0}</span>
        {venue.phone ? <span className="nyx-panel px-2 py-1">{venue.phone}</span> : null}
        {venue.instagram ? (
          <a
            href={instagramProfileUrl(venue.instagram)}
            target="_blank"
            rel="noopener noreferrer"
            className="nyx-panel nyx-interactive px-2 py-1 text-neon"
          >
            @{venue.instagram}
          </a>
        ) : null}
        {venue.website ? (
          <a href={venue.website} target="_blank" rel="noopener noreferrer nofollow" className="nyx-panel nyx-interactive px-2 py-1 text-neon">
            Website
          </a>
        ) : null}
      </div>
    </div>
  );
}

export default async function VenuePage({ params }: { params: { id: string } }) {
  if (isOfflineDemoMode()) {
    const venue = demoVenues.find((item) => item.id === params.id);
    if (!venue) {
      notFound();
    }
    const clips = demoFeedClips().filter((clip) => clip.venue_id === params.id);
    return (
      <section className="space-y-4">
        <VenueHero venue={venue} liveState={clips.length > 0} />
        <FeedList clips={clips} loading={false} />
        <ChatRoom roomId={`demo-venue-${params.id}`} canPost />
      </section>
    );
  }

  const supabase = createClient();
  const { data: venue } = await supabase.from("venues").select("*").eq("id", params.id).maybeSingle();
  if (!venue) {
    notFound();
  }

  const now = new Date().toISOString();
  const { data: clipsData } = await supabase
    .from("clips")
    .select("*, users_profile(name,instagram_handle,verified_badge,trust_score), venues(name,category)")
    .eq("venue_id", params.id)
    .eq("soft_deleted", false)
    .gt("visibility_until", now)
    .order("created_at", { ascending: false })
    .limit(20);

  const clips: FeedClip[] = ((clipsData as ClipJoinRow[]) ?? []).map((entry, index) => ({
    id: entry.id,
    city_id: entry.city_id,
    venue_id: entry.venue_id,
    event_id: entry.event_id,
    party_id: entry.party_id,
    venue_name: entry.venues?.name ?? null,
    venue_category: entry.venues?.category ?? null,
    distance_m: 0,
    created_at: entry.created_at,
    visibility_until: entry.visibility_until,
    duration_sec: entry.duration_sec,
    tags: Array.isArray(entry.tags) ? entry.tags : [],
    crowd_level: entry.crowd_level,
    genre: entry.genre,
    video_path: entry.video_path,
    video_url: resolveVideoUrl(entry.video_path, index),
    post_velocity_60m: 0,
    chat_velocity_60m: 0,
    trust_score: entry.users_profile?.trust_score ?? 1,
    heat_score: 0,
    user_name: entry.users_profile?.name ?? "Anonymous",
    instagram_handle: entry.users_profile?.instagram_handle ?? "",
    verified_badge: entry.users_profile?.verified_badge ?? false
  }));

  const { data: room } = await supabase
    .from("chat_rooms")
    .select("id")
    .eq("type", "venue")
    .eq("related_id", params.id)
    .gt("expires_at", now)
    .maybeSingle();

  const liveState = clips.length > 0;
  const highEnergy = clips.filter((clip) => clip.crowd_level === "high").length;
  const avgTrust = clips.length ? clips.reduce((acc, clip) => acc + clip.trust_score, 0) / clips.length : 0;

  return (
    <section className="space-y-4">
      <VenueHero venue={venue as Venue} liveState={liveState} />
      <section className="nyx-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Venue Pulse</p>
            <h2 className="nyx-title text-2xl text-ink">{clips.length} active posts now</h2>
          </div>
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs text-muted">
            Avg trust {avgTrust.toFixed(2)}
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="nyx-panel rounded-xl p-2.5 text-xs">
            <p className="text-muted">Live clips</p>
            <p className="mt-1 text-xl font-semibold text-ink">{clips.length}</p>
          </div>
          <div className="nyx-panel rounded-xl p-2.5 text-xs">
            <p className="text-muted">High energy</p>
            <p className="mt-1 text-xl font-semibold text-ink">{highEnergy}</p>
          </div>
          <div className="nyx-panel rounded-xl p-2.5 text-xs">
            <p className="text-muted">Chat status</p>
            <p className="mt-1 text-xl font-semibold text-ink">{room?.id && liveState ? "OPEN" : "CLOSED"}</p>
          </div>
        </div>
        <div className="hide-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {clips.slice(0, 8).map((clip) => (
            <div key={clip.id} className="nyx-panel min-w-[220px] rounded-xl p-2.5 text-xs">
              <p className="font-semibold text-ink">{clip.user_name}</p>
              <p className="mt-0.5 text-muted">{clip.tags.slice(0, 2).join(" · ") || "live pulse"}</p>
              <p className="mt-0.5 text-muted">crowd {clip.crowd_level} · trust {clip.trust_score.toFixed(2)}</p>
            </div>
          ))}
          {!clips.length ? <p className="text-xs text-muted">No active pulses yet.</p> : null}
        </div>
      </section>
      <FeedList clips={clips} loading={false} />
      {room?.id && liveState ? (
        <ChatRoom roomId={room.id} canPost />
      ) : (
        <div className="nyx-card p-4 text-sm text-muted">Live chat opens only while venue has active clips.</div>
      )}
    </section>
  );
}
