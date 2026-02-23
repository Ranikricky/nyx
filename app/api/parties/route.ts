import { NextRequest, NextResponse } from "next/server";
import { demoParties } from "@/lib/demo/data";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const cityId = request.nextUrl.searchParams.get("cityId");
  if (!cityId) {
    return NextResponse.json({ parties: [] });
  }

  if (isOfflineDemoMode()) {
    return NextResponse.json({ parties: demoParties.filter((party) => party.city_id === cityId) });
  }
  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      { parties: [], error: "Supabase public env missing. Configure env or enable demo mode." },
      { status: 503 }
    );
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("parties")
    .select("id,city_id,host_user_id,title,approx_area,start_time,end_time,rules,allow_attendee_posts")
    .eq("city_id", cityId)
    .gt("end_time", new Date().toISOString())
    .order("start_time", { ascending: true })
    .limit(200);

  return NextResponse.json({ parties: data ?? [] });
}
