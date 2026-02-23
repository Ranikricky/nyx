export type Role = "user" | "creator" | "venue_owner" | "trusted_host" | "admin";

export interface City {
  id: string;
  name: string;
  slug: string;
  country: string;
  lat_center: number;
  lng_center: number;
  radius_km: number;
  active: boolean;
}

export interface FeedClip {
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
  video_url: string;
  post_velocity_60m: number;
  chat_velocity_60m: number;
  trust_score: number;
  heat_score: number;
  user_name: string;
  instagram_handle: string;
  verified_badge: boolean;
  trust_explanation?: TrustExplanation;
}

export interface TrustExplanation {
  score: number;
  confidence: "low" | "medium" | "high";
  reasons: string[];
  anomalies: string[];
}

export interface Venue {
  id: string;
  city_id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  price_for_two: number | null;
  cover_charge: number | null;
  instagram: string | null;
  website: string | null;
  phone: string | null;
  opening_hours: Record<string, string> | null;
  verified: boolean;
}

export interface EventItem {
  id: string;
  city_id: string;
  venue_id: string;
  title: string;
  start_time: string;
  end_time: string;
  cover_charge: number | null;
  description: string | null;
  tags: string[] | null;
}

export interface Party {
  id: string;
  city_id: string;
  host_user_id: string;
  title: string;
  approx_area: string;
  start_time: string;
  end_time: string;
  rules: string | null;
  allow_attendee_posts: boolean;
}

export interface UserProfile {
  id: string;
  phone: string | null;
  name: string;
  instagram_handle: string;
  role: Role;
  verified_badge: boolean;
  trust_score: number;
  shadow_banned: boolean;
}

export interface PredictionCard {
  id: string;
  title: string;
  crowd_trajectory: "rising" | "steady" | "cooling";
  queue_likelihood: "low" | "medium" | "high";
  vibe_shift_probability: number;
  confidence_low: number;
  confidence_high: number;
  sparse: boolean;
}

export interface NightPlan {
  now: string;
  next: string;
  fallback: string;
  rationale: string;
}

export interface TonightMission {
  key: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
}

export interface ReopenTrigger {
  id: string;
  title: string;
  detail: string;
  severity: "low" | "medium" | "high";
}
