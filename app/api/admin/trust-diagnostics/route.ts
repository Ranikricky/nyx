import { NextRequest, NextResponse } from "next/server";
import { demoFeedClips, demoReports } from "@/lib/demo/data";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { enrichFeedWithTrustGraph } from "@/lib/domain/intel";
import { createClient } from "@/lib/supabase/server";

type ReportRow = {
  target_type: string;
  target_id: string;
  status: string;
};

type FeedRow = {
  id: string;
  city_id: string;
  venue_id: string | null;
  venue_name: string | null;
  distance_m: number;
  created_at: string;
  visibility_until: string;
  duration_sec: number;
  tags: string[] | null;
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
  event_id: string | null;
  party_id: string | null;
  venue_category: string | null;
};

export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("cityId");
  if (!cityId) return NextResponse.json({ error: "cityId required" }, { status: 400 });

  if (isOfflineDemoMode()) {
    const trustClips = enrichFeedWithTrustGraph(demoFeedClips());
    const diagnostics = trustClips.slice(0, 10).map((clip) => ({
      clip_id: clip.id,
      venue_name: clip.venue_name,
      user_name: clip.user_name,
      trust_score: Number(clip.trust_score.toFixed(2)),
      confidence: clip.trust_explanation?.confidence ?? "low",
      anomalies: clip.trust_explanation?.anomalies ?? [],
      open_reports: demoReports.filter((report) => report.target_id === clip.id && report.status !== "closed").length
    }));
    return NextResponse.json({ diagnostics });
  }

  if (!hasSupabasePublicEnv()) {
    return NextResponse.json({ error: "Supabase env missing" }, { status: 503 });
  }

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users_profile").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [{ data: rows }, { data: reportRows }] = await Promise.all([
    supabase.rpc("get_live_feed", {
      p_city_id: cityId,
      p_user_lat: 28.4595,
      p_user_lng: 77.0266,
      p_radius_m: 9000,
      p_category: "all",
      p_sort: "trending",
      p_open_now: false,
      p_free_entry: false,
      p_trending_only: false,
      p_new_only: false,
      p_limit: 40
    }),
    supabase.from("reports").select("target_type,target_id,status").in("target_type", ["clip"]).limit(500)
  ]);

  const clips = enrichFeedWithTrustGraph(
    ((rows as FeedRow[] | null) ?? []).map((entry, index) => ({
      ...entry,
      tags: entry.tags ?? [],
      video_url: `diagnostic://${index}`
    }))
  );
  const reports = (reportRows as ReportRow[] | null) ?? [];

  const diagnostics = clips.slice(0, 40).map((clip) => ({
    clip_id: clip.id,
    venue_name: clip.venue_name,
    user_name: clip.user_name,
    trust_score: Number(clip.trust_score.toFixed(2)),
    confidence: clip.trust_explanation?.confidence ?? "low",
    anomalies: clip.trust_explanation?.anomalies ?? [],
    open_reports: reports.filter((report) => report.target_type === "clip" && report.target_id === clip.id && report.status !== "closed").length
  }));

  return NextResponse.json({ diagnostics });
}
