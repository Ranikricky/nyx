import { env } from "@/lib/config/env";

export function hasSupabasePublicEnv(): boolean {
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function isOfflineDemoMode(): boolean {
  return env.NEXT_PUBLIC_DEMO_MODE === true;
}
