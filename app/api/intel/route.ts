import { NextRequest, NextResponse } from "next/server";
import { getDemoFeed } from "@/lib/demo/feed";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import {
  buildNightPlan,
  buildPredictionCards,
  buildReopenTriggers,
  buildTonightMissions,
  enrichFeedWithTrustGraph
} from "@/lib/domain/intel";
import type { FeedClip } from "@/lib/domain/types";
import { createClient } from "@/lib/supabase/server";
import { resolveVideoUrl } from "@/lib/server/media";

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
  const radius = Number(params.get("radius") ?? "3000");
  if (!cityId) return NextResponse.json({ error: "cityId required" }, { status: 400 });

  let clips: FeedClip[] = [];
  if (isOfflineDemoMode()) {
    clips = getDemoFeed({
      category: params.get("category") ?? "all",
      sort: "trending",
      radius,
      openNow: parseBoolean(params.get("openNow")),
      freeEntry: parseBoolean(params.get("freeEntry")),
      trendingOnly: parseBoolean(params.get("trendingOnly")),
      newOnly: parseBoolean(params.get("newOnly")),
      socialMode: parseBoolean(params.get("socialMode")),
      experienceMode: parseBoolean(params.get("experienceMode")),
      sparksMode: parseBoolean(params.get("sparksMode"))
    });
  } else {
    if (!hasSupabasePublicEnv()) {
      return NextResponse.json({ error: "Supabase env missing" }, { status: 503 });
    }
    const supabase = createClient();
    const { data } = await supabase.rpc("get_live_feed", {
      p_city_id: cityId,
      p_user_lat: lat,
      p_user_lng: lng,
      p_radius_m: Math.max(radius, 3000),
      p_category: "all",
      p_sort: "trending",
      p_open_now: false,
      p_free_entry: false,
      p_trending_only: false,
      p_new_only: false,
      p_limit: 30
    });
    clips = ((data as FeedRow[] | null) ?? []).map((entry, index) => ({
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

  const trustClips = enrichFeedWithTrustGraph(clips);
  const predictions = buildPredictionCards(trustClips);
  const nightPlan = buildNightPlan(trustClips);
  let missions = buildTonightMissions(trustClips);
  const triggers = buildReopenTriggers(trustClips);

  if (!isOfflineDemoMode() && hasSupabasePublicEnv()) {
    const supabase = createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (user) {
      const { data: savedMissions } = await supabase
        .from("user_mission_progress")
        .select("mission_key,progress,target,completed,mission_date")
        .eq("user_id", user.id)
        .eq("city_id", cityId)
        .eq("mission_date", new Date().toISOString().slice(0, 10));

      const savedMap = new Map(
        ((savedMissions as Array<{ mission_key: string; progress: number; target: number; completed: boolean }>) ?? []).map((row) => [
          row.mission_key,
          row
        ])
      );
      missions = missions.map((mission) => {
        const saved = savedMap.get(mission.key);
        if (!saved) return mission;
        const progress = Math.max(mission.progress, saved.progress ?? 0);
        const target = Math.max(mission.target, saved.target ?? mission.target);
        const completed = mission.completed || Boolean(saved.completed);
        return { ...mission, progress, target, completed };
      });
    }
  }

  return NextResponse.json({
    predictions,
    nightPlan,
    missions,
    triggers
  });
}
