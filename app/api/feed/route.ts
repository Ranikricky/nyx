import { NextRequest, NextResponse } from "next/server";
import { getDemoFeed } from "@/lib/demo/feed";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { enrichFeedWithTrustGraph } from "@/lib/domain/intel";
import type { FeedClip } from "@/lib/domain/types";
import { createClient } from "@/lib/supabase/server";
import { demoModeEnabled, resolveVideoUrl } from "@/lib/server/media";

type FeedRow = {
  id: string;
  city_id: string;
  venue_id: string | null;
  event_id: string | null;
  party_id: string | null;
  venue_name: string | null;
  venue_category: string | null;
  distance_m: number;
  created_at: string;
  visibility_until: string;
  duration_sec: number;
  tags: string[];
  crowd_level: "low" | "med" | "high";
  genre: string | null;
  video_path: string;
  post_velocity_60m: number;
  chat_velocity_60m: number;
  trust_score: number;
  heat_score: number;
  user_name: string;
  instagram_handle: string;
  verified_badge: boolean;
};

function parseBoolean(value: string | null): boolean {
  return value === "true";
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const cityId = params.get("cityId");
  const lat = Number(params.get("lat") ?? "28.4595");
  const lng = Number(params.get("lng") ?? "77.0266");
  const category = params.get("category") ?? "all";
  const sort = params.get("sort") ?? "trending";
  const radius = Number(params.get("radius") ?? "2000");

  if (!cityId) {
    return NextResponse.json({ clips: [] });
  }

  if (isOfflineDemoMode()) {
    const demoClips = getDemoFeed({
      category,
      sort: sort === "nearest" || sort === "recent" ? sort : "trending",
      radius,
      openNow: parseBoolean(params.get("openNow")),
      freeEntry: parseBoolean(params.get("freeEntry")),
      trendingOnly: parseBoolean(params.get("trendingOnly")),
      newOnly: parseBoolean(params.get("newOnly")),
      socialMode: parseBoolean(params.get("socialMode")),
      experienceMode: parseBoolean(params.get("experienceMode")),
      sparksMode: parseBoolean(params.get("sparksMode"))
    });

    return NextResponse.json({
      clips: enrichFeedWithTrustGraph(demoClips),
      broadened: demoClips.length < 5,
      emptyMessage: demoClips.length ? null : "Be the first to pulse tonight.",
      explainability:
        "Demo feed is deterministic and filtered by category, radius, open now, free entry, trending, new and social modes."
    });
  }
  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      {
        clips: [],
        error:
          "Supabase public env is missing. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY or enable NEXT_PUBLIC_DEMO_MODE=true."
      },
      { status: 503 }
    );
  }

  const supabase = createClient();

  const { data, error } = await supabase.rpc("get_live_feed", {
    p_city_id: cityId,
    p_user_lat: lat,
    p_user_lng: lng,
    p_radius_m: radius,
    p_category: category,
    p_sort: sort,
    p_open_now: parseBoolean(params.get("openNow")),
    p_free_entry: parseBoolean(params.get("freeEntry")),
    p_trending_only: parseBoolean(params.get("trendingOnly")),
    p_new_only: parseBoolean(params.get("newOnly")),
    p_limit: 40
  });

  const sourceRows = (data as FeedRow[] | null) ?? [];

  let clips: FeedClip[] = sourceRows.map((entry, index) => ({
    id: entry.id,
    city_id: entry.city_id,
    venue_id: entry.venue_id,
    event_id: entry.event_id,
    party_id: entry.party_id,
    venue_name: entry.venue_name,
    venue_category: entry.venue_category,
    distance_m: entry.distance_m,
    created_at: entry.created_at,
    visibility_until: entry.visibility_until,
    duration_sec: entry.duration_sec,
    tags: entry.tags ?? [],
    crowd_level: entry.crowd_level,
    genre: entry.genre,
    video_path: entry.video_path,
    video_url: resolveVideoUrl(entry.video_path, index),
    post_velocity_60m: entry.post_velocity_60m,
    chat_velocity_60m: entry.chat_velocity_60m,
    trust_score: entry.trust_score,
    heat_score: entry.heat_score,
    user_name: entry.user_name,
    instagram_handle: entry.instagram_handle,
    verified_badge: entry.verified_badge
  }));

  if ((!clips.length || clips.length < 5) && !error) {
    const { data: broader } = await supabase.rpc("get_live_feed", {
      p_city_id: cityId,
      p_user_lat: lat,
      p_user_lng: lng,
      p_radius_m: Math.max(radius, 6000),
      p_category: category,
      p_sort: sort,
      p_open_now: false,
      p_free_entry: false,
      p_trending_only: false,
      p_new_only: false,
      p_limit: 40
    });

    clips = ((broader as FeedRow[] | null) ?? []).map((entry, index) => ({
      id: entry.id,
      city_id: entry.city_id,
      venue_id: entry.venue_id,
      event_id: entry.event_id,
      party_id: entry.party_id,
      venue_name: entry.venue_name,
      venue_category: entry.venue_category,
      distance_m: entry.distance_m,
      created_at: entry.created_at,
      visibility_until: entry.visibility_until,
      duration_sec: entry.duration_sec,
      tags: entry.tags ?? [],
      crowd_level: entry.crowd_level,
      genre: entry.genre,
      video_path: entry.video_path,
      video_url: resolveVideoUrl(entry.video_path, index),
      post_velocity_60m: entry.post_velocity_60m,
      chat_velocity_60m: entry.chat_velocity_60m,
      trust_score: entry.trust_score,
      heat_score: entry.heat_score,
      user_name: entry.user_name,
      instagram_handle: entry.instagram_handle,
      verified_badge: entry.verified_badge
    }));
  }

  if (!clips.length && demoModeEnabled()) {
    clips = [0, 1, 2].map((entry) => ({
      id: `demo-${entry}`,
      city_id: cityId,
      venue_id: null,
      event_id: null,
      party_id: null,
      venue_name: "Demo Pulse",
      venue_category: "club",
      distance_m: 800 + entry * 300,
      created_at: new Date(Date.now() - entry * 1000 * 60 * 4).toISOString(),
      visibility_until: new Date(Date.now() + 45 * 60 * 1000).toISOString(),
      duration_sec: 12,
      tags: ["packed", "demo"],
      crowd_level: "high",
      genre: "House",
      video_path: "demo://clip",
      video_url: resolveVideoUrl("demo://clip", entry),
      post_velocity_60m: 4,
      chat_velocity_60m: 6,
      trust_score: 1,
      heat_score: 12,
      user_name: "Nyx Demo",
      instagram_handle: "nyx.live",
      verified_badge: true
    }));
  }

  return NextResponse.json({
    clips: enrichFeedWithTrustGraph(clips),
    broadened: clips.length < 5,
    emptyMessage: !clips.length ? "Be the first to pulse tonight." : null
  });
}
