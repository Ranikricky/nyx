import { cache } from "react";
import { env } from "@/lib/config/env";
import { demoCity } from "@/lib/demo/data";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import type { City } from "@/lib/domain/types";

export const getLaunchCity = cache(async (): Promise<City | null> => {
  if (isOfflineDemoMode()) {
    return demoCity;
  }
  if (!hasSupabasePublicEnv()) {
    return null;
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("cities")
    .select("id,name,slug,country,lat_center,lng_center,radius_km,active")
    .eq("slug", env.NYX_CITY_SLUG)
    .eq("active", true)
    .single();

  return (data as City | null) ?? null;
});
