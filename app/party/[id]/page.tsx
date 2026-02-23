import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/chat/ChatRoom";
import { FeedList } from "@/components/feed/FeedList";
import { PartyActions } from "@/components/party/PartyActions";
import { demoFeedClips, demoParties } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import { resolveVideoUrl } from "@/lib/server/media";
import type { FeedClip, Party } from "@/lib/domain/types";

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

export default async function PartyPage({ params }: { params: { id: string } }) {
  if (isOfflineDemoMode()) {
    const party = demoParties.find((item) => item.id === params.id);
    if (!party) notFound();
    const clips = demoFeedClips().filter((clip) => clip.party_id === params.id);

    return (
      <section className="space-y-4">
        <div className="nyx-card p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Private Party</p>
          <h1 className="nyx-title mt-1 text-3xl">{party.title}</h1>
          <p className="mt-1 text-sm text-muted">Approx area: {party.approx_area}</p>
          <p className="mt-2 text-xs text-muted">Exact address remains hidden until RSVP approval.</p>
        </div>
        <PartyActions partyId={party.id} initialStatus="approved" isHost allowAttendeePosts={party.allow_attendee_posts} />
        <FeedList clips={clips} loading={false} />
        <ChatRoom roomId={`demo-party-${params.id}`} canPost />
      </section>
    );
  }

  const supabase = createClient();
  const nowIso = new Date().toISOString();

  const { data: party } = await supabase
    .from("parties")
    .select("id,city_id,host_user_id,title,approx_area,start_time,end_time,rules,allow_attendee_posts")
    .eq("id", params.id)
    .maybeSingle();
  if (!party) notFound();

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data: rsvp } = await supabase
    .from("rsvps")
    .select("status")
    .eq("party_id", params.id)
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  const approved = rsvp?.status === "approved";

  const { data: clipsData } = await supabase
    .from("clips")
    .select("*, users_profile(name,instagram_handle,verified_badge)")
    .eq("party_id", params.id)
    .eq("soft_deleted", false)
    .gt("visibility_until", nowIso)
    .order("created_at", { ascending: false })
    .limit(20);

  const clips: FeedClip[] = ((clipsData as ClipJoinRow[]) ?? []).map((entry, index) => ({
    id: entry.id,
    city_id: entry.city_id,
    venue_id: entry.venue_id,
    event_id: entry.event_id,
    party_id: entry.party_id,
    venue_name: (party as Party).title,
    venue_category: "private party",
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
    .eq("type", "party")
    .eq("related_id", params.id)
    .gt("expires_at", nowIso)
    .maybeSingle();

  return (
    <section className="space-y-4">
      <div className="nyx-card p-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Private Party</p>
        <h1 className="nyx-title mt-1 text-3xl">{(party as Party).title}</h1>
        <p className="mt-1 text-sm text-muted">Approx area: {(party as Party).approx_area}</p>
        <p className="mt-2 text-xs text-muted">Exact address remains hidden until RSVP approval.</p>
      </div>
      <PartyActions
        partyId={(party as Party).id}
        initialStatus={(rsvp?.status as "requested" | "approved" | "denied" | null) ?? null}
        isHost={(party as Party).host_user_id === user?.id}
        allowAttendeePosts={(party as Party).allow_attendee_posts}
      />
      {approved ? (
        <FeedList clips={clips} loading={false} />
      ) : (
        <div className="nyx-card p-4 text-sm text-muted">Only approved RSVPs can view party clips and chat.</div>
      )}
      {room?.id && approved ? <ChatRoom roomId={room.id} canPost /> : null}
    </section>
  );
}
