"use client";

import Link from "next/link";
import { formatDistanceToNowStrict } from "date-fns";
import { LiveBadge } from "@/components/LiveBadge";
import type { FeedClip } from "@/lib/domain/types";
import { instagramProfileUrl } from "@/lib/security/links";

interface FeedCardProps {
  clip: FeedClip;
  active: boolean;
}

export function FeedCard({ clip, active }: FeedCardProps) {
  const postedAgo = formatDistanceToNowStrict(new Date(clip.created_at), { addSuffix: true });

  return (
    <article className="nyx-card mb-5 overflow-hidden p-3 md:p-4">
      <div className="relative overflow-hidden rounded-3xl">
        <video
          src={clip.video_url}
          className={`h-[72vh] min-h-[480px] w-full bg-black object-cover md:h-[74vh] ${
            active ? "nyx-video-active" : "nyx-video-idle"
          }`}
          muted
          controls={false}
          autoPlay={active}
          playsInline
          loop
          preload="metadata"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
          <span className="rounded-full border border-white/35 bg-black/30 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/90 backdrop-blur">
            {clip.venue_category ?? "Area pulse"}
          </span>
          <LiveBadge />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
          <h2 className="nyx-title text-2xl md:text-3xl">{clip.venue_name ?? "Area Pulse"}</h2>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-white/75">
            {Math.max(1, Math.round(clip.distance_m))}m away · {postedAgo}
          </p>

          <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
            {clip.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full border border-white/30 bg-white/15 px-2 py-1 backdrop-blur-sm">
                #{tag}
              </span>
            ))}
            <span className="rounded-full border border-white/30 bg-white/15 px-2 py-1 backdrop-blur-sm">
              Crowd {clip.crowd_level}
            </span>
            {clip.genre && (
              <span className="rounded-full border border-white/30 bg-white/15 px-2 py-1 backdrop-blur-sm">{clip.genre}</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="nyx-panel px-3 py-2">
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Live Confidence</p>
          <details className="mt-2 text-[11px] text-muted">
            <summary className="cursor-pointer select-none text-neon">Why trusted</summary>
            <p className="mt-1 max-w-[34ch]">
              {clip.trust_explanation?.reasons?.[0] ??
                "Built from recent activity, proximity, and moderation signals from the last hour."}
            </p>
          </details>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <a
            href={instagramProfileUrl(clip.instagram_handle)}
            target="_blank"
            rel="noopener noreferrer"
            className="nyx-interactive rounded-full border border-neon/55 bg-white/10 px-3 py-2 text-white"
          >
            @{clip.instagram_handle}
          </a>
          {clip.venue_id && (
            <Link href={`/venue/${clip.venue_id}`} className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-3 py-2 text-white">
              Venue
            </Link>
          )}
          {clip.event_id && (
            <Link href={`/event/${clip.event_id}`} className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-3 py-2 text-white">
              Event
            </Link>
          )}
          {clip.party_id && (
            <Link href={`/party/${clip.party_id}`} className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-3 py-2 text-white">
              Party
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
