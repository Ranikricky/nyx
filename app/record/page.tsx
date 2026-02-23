import { RecordComposer } from "@/components/record/RecordComposer";
import { demoEvents, demoParties, demoVenues } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import { getLaunchCity } from "@/lib/server/city";
import type { EventItem, Party, Venue } from "@/lib/domain/types";

export default async function RecordPage() {
  const city = await getLaunchCity();
  if (!city) {
    return <div className="nyx-card p-6">City unavailable.</div>;
  }

  if (isOfflineDemoMode()) {
    return (
      <RecordComposer cityId={city.id} venues={demoVenues} events={demoEvents} parties={demoParties} />
    );
  }

  const supabase = createClient();
  const [{ data: venuesData }, { data: eventsData }, { data: partiesData }] = await Promise.all([
    supabase.from("venues").select("*").eq("city_id", city.id).order("name"),
    supabase
      .from("events")
      .select("*")
      .eq("city_id", city.id)
      .gt("end_time", new Date().toISOString())
      .order("start_time"),
    supabase
      .from("parties")
      .select("id,city_id,host_user_id,title,approx_area,start_time,end_time,rules,allow_attendee_posts")
      .eq("city_id", city.id)
      .gt("end_time", new Date().toISOString())
      .order("start_time")
  ]);

  return (
    <RecordComposer
      cityId={city.id}
      venues={(venuesData as Venue[]) ?? []}
      events={(eventsData as EventItem[]) ?? []}
      parties={(partiesData as Party[]) ?? []}
    />
  );
}
