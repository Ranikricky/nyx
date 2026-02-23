import { NextRequest, NextResponse } from "next/server";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

interface MissionPayload {
  cityId: string;
  missionKey: string;
  progress: number;
  target: number;
  completed: boolean;
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as MissionPayload;
  if (!body?.cityId || !body?.missionKey) {
    return NextResponse.json({ error: "cityId and missionKey are required" }, { status: 400 });
  }

  if (isOfflineDemoMode()) {
    return NextResponse.json({ ok: true, mode: "demo" });
  }
  if (!hasSupabasePublicEnv()) {
    return NextResponse.json({ error: "Supabase env missing" }, { status: 503 });
  }

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase.rpc("upsert_mission_progress", {
    p_city_id: body.cityId,
    p_mission_key: body.missionKey,
    p_progress: Math.max(0, Math.round(body.progress ?? 0)),
    p_target: Math.max(1, Math.round(body.target ?? 1)),
    p_completed: Boolean(body.completed)
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
