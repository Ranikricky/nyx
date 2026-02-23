import { NextRequest, NextResponse } from "next/server";
import { demoEvents } from "@/lib/demo/data";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("cityId");
  if (!cityId) {
    return NextResponse.json({ events: [] });
  }

  if (isOfflineDemoMode()) {
    return NextResponse.json({ events: demoEvents.filter((event) => event.city_id === cityId) });
  }
  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      { events: [], error: "Supabase public env missing. Configure env or enable demo mode." },
      { status: 503 }
    );
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("city_id", cityId)
    .gt("end_time", new Date().toISOString())
    .order("start_time", { ascending: true })
    .limit(200);

  return NextResponse.json({ events: data ?? [] });
}
