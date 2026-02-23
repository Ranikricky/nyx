import type { FeedClip } from "@/lib/domain/types";
import { demoFeedClips, demoVenues } from "@/lib/demo/data";

interface DemoFeedQuery {
  category: string;
  sort: "trending" | "nearest" | "recent";
  radius: number;
  openNow: boolean;
  freeEntry: boolean;
  trendingOnly: boolean;
  newOnly: boolean;
  socialMode: boolean;
  experienceMode: boolean;
  sparksMode: boolean;
}

function isVenueOpenNow(venueId: string | null): boolean {
  if (!venueId) {
    return false;
  }
  const venue = demoVenues.find((item) => item.id === venueId);
  if (!venue?.opening_hours?.daily) {
    return true;
  }
  const hour = new Date().getHours();
  return hour >= 17 || hour <= 3;
}

function venueHasFreeEntry(venueId: string | null): boolean {
  if (!venueId) {
    return false;
  }
  const venue = demoVenues.find((item) => item.id === venueId);
  return (venue?.cover_charge ?? 1) === 0;
}

export function getDemoFeed(query: DemoFeedQuery): FeedClip[] {
  const now = Date.now();
  const normalizedCategory = query.category.toLowerCase();

  const filtered = demoFeedClips().filter((clip) => {
    if (normalizedCategory !== "all") {
      const clipCategory = (clip.venue_category ?? "").toLowerCase();
      if (normalizedCategory === "pool party") {
        const hasPoolTag = clip.tags.some((tag) => tag.toLowerCase().includes("pool"));
        if (clipCategory !== "pool party" && !hasPoolTag) {
          return false;
        }
      } else if (clipCategory !== normalizedCategory) {
        return false;
      }
    }

    if (clip.distance_m > query.radius) {
      return false;
    }

    if (query.openNow && !isVenueOpenNow(clip.venue_id)) {
      return false;
    }

    if (query.freeEntry && !venueHasFreeEntry(clip.venue_id)) {
      return false;
    }

    if (query.trendingOnly && clip.heat_score < 10) {
      return false;
    }

    if (query.newOnly) {
      const createdMs = new Date(clip.created_at).getTime();
      if (createdMs < now - 12 * 60_000) {
        return false;
      }
    }

    if (query.socialMode && !clip.tags.some((tag) => tag.toLowerCase().includes("social"))) {
      return false;
    }

    if (query.experienceMode && !clip.tags.some((tag) => tag.toLowerCase().includes("experience"))) {
      return false;
    }

    if (query.sparksMode && !clip.tags.some((tag) => tag.toLowerCase().includes("spark"))) {
      return false;
    }

    return true;
  });

  if (query.sort === "nearest") {
    return filtered.sort((a, b) => a.distance_m - b.distance_m);
  }

  if (query.sort === "recent") {
    return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  return filtered.sort((a, b) => b.heat_score - a.heat_score);
}
