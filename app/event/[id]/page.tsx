import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { FeedList } from "@/components/feed/FeedList";
import { demoEvents, demoFeedClips } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import { resolveVideoUrl } from "@/lib/server/media";
import type { EventItem, FeedClip } from "@/lib/domain/types";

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
  users_profile: { name: string; instagram_handle: string; verified_badge: boolean } | null;
};

export default async function EventPage({ params }: { params: { id: string } }) {
  if (isOfflineDemoMode()) {
    const event = demoEvents.find((item) => item.id === params.id);
    if (!event) notFound();
    const clips = demoFeedClips().filter((clip) => clip.event_id === params.id);

    return (
      <section className="space-y-4">
        <div className="nyx-card p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Event</p>
          <h1 className="nyx-title mt-1 text-3xl">{event.title}</h1>
          <p className="mt-1 text-sm text-muted">{event.start_time} to {event.end_time}</p>
        </div>
        <FeedList clips={clips} loading={false} />
        <ChatRoom roomId={`demo-event-${params.id}`} canPost />
      </section>
    );
  }

  const supabase = createClient();
  const now = new Date();
  const { data: event } = await supabase.from("events").select("*").eq("id", params.id).maybeSingle();
  if (!event) notFound();

  const { data: clipsData } = await supabase
    .from("clips")
    .select("*, users_profile(name,instagram_handle,verified_badge)")
    .eq("event_id", params.id)
    .eq("soft_deleted", false)
    .gt("visibility_until", now.toISOString())
    .order("created_at", { ascending: false })
    .limit(20);

  const clips: FeedClip[] = ((clipsData as ClipJoinRow[]) ?? []).map((entry, index) => ({
    id: entry.id,
    city_id: entry.city_id,
    venue_id: entry.venue_id,
    event_id: entry.event_id,
    party_id: entry.party_id,
    venue_name: (event as EventItem).title,
    venue_category: "event",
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
    trust_score: 1,
    heat_score: 0,
    user_name: entry.users_profile?.name ?? "Anonymous",
    instagram_handle: entry.users_profile?.instagram_handle ?? "",
    verified_badge: entry.users_profile?.verified_badge ?? false
  }));

  const { data: room } = await supabase
    .from("chat_rooms")
    .select("id")
    .eq("type", "event")
    .eq("related_id", params.id)
    .gt("expires_at", now.toISOString())
    .maybeSingle();

  return (
    <section className="space-y-4">
      <div className="nyx-card p-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Event</p>
        <h1 className="nyx-title mt-1 text-3xl">{(event as EventItem).title}</h1>
        <p className="mt-1 text-sm text-muted">{(event as EventItem).start_time} to {(event as EventItem).end_time}</p>
      </div>
      <FeedList clips={clips} loading={false} />
      {room?.id ? (
        <ChatRoom roomId={room.id} canPost />
      ) : (
        <div className="nyx-card p-4 text-sm text-muted">Event chat opens 1 hour before start and closes 1 hour after end.</div>
      )}
    </section>
  );
}
