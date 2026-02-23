import { NextRequest, NextResponse } from "next/server";
import { demoVenues } from "@/lib/demo/data";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("cityId");
  if (!cityId) {
    return NextResponse.json({ venues: [] });
  }

  if (isOfflineDemoMode()) {
    return NextResponse.json({ venues: demoVenues.filter((venue) => venue.city_id === cityId) });
  }
  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      { venues: [], error: "Supabase public env missing. Configure env or enable demo mode." },
      { status: 503 }
    );
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("venues")
    .select("*")
    .eq("city_id", cityId)
    .order("verified", { ascending: false })
    .order("name", { ascending: true })
    .limit(200);

  return NextResponse.json({ venues: data ?? [] });
}
