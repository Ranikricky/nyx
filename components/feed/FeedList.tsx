"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FeedCard } from "@/components/FeedCard";
import { FeedSkeleton } from "@/components/feed/FeedSkeleton";
import type { FeedClip } from "@/lib/domain/types";

export function FeedList({ clips, loading }: { clips: FeedClip[]; loading: boolean }) {
  const [focusIndex, setFocusIndex] = useState(0);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const clipIds = useMemo(() => clips.map((clip) => clip.id), [clips]);

  const renderRange = useMemo(
    () => ({ start: Math.max(0, focusIndex - 1), end: Math.min(clips.length - 1, focusIndex + 1) }),
    [clips.length, focusIndex]
  );

  useEffect(() => {
    sectionRefs.current = sectionRefs.current.slice(0, clips.length);
    setFocusIndex((current) => Math.min(current, Math.max(clips.length - 1, 0)));
  }, [clips.length, clipIds]);

  useEffect(() => {
    if (!clips.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!best) {
          return;
        }
        const target = best.target as HTMLElement;
        const idx = Number(target.dataset.index);
        if (!Number.isNaN(idx)) {
          setFocusIndex(idx);
        }
      },
      { threshold: [0.35, 0.55, 0.75] }
    );

    const refs = sectionRefs.current.slice(0, clips.length);
    refs.forEach((section) => {
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, [clips.length]);

  if (loading) {
    return (
      <>
        <FeedSkeleton />
        <FeedSkeleton />
      </>
    );
  }

  if (!clips.length) {
    return (
      <div className="nyx-card p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Quiet zone</p>
        <h3 className="nyx-title mt-2 text-2xl">No pulses in your area.</h3>
        <p className="mt-1 text-sm text-muted">Be the first to pulse tonight.</p>
      </div>
    );
  }

  return (
    <div>
      {clips.map((clip, index) => {
        const active = index >= renderRange.start && index <= renderRange.end;
        return (
          <section
            key={clip.id}
            ref={(el) => {
              sectionRefs.current[index] = el;
            }}
            data-index={index}
            onMouseEnter={() => setFocusIndex(index)}
            onFocus={() => setFocusIndex(index)}
            className="nyx-feed-item"
            style={{ animationDelay: `${Math.min(index * 45, 280)}ms` }}
          >
            <FeedCard clip={clip} active={active} />
          </section>
        );
      })}
    </div>
  );
}
