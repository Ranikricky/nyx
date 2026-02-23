"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import type { Venue } from "@/lib/domain/types";

interface LazyVenueMapProps {
  center: [number, number];
  venues: Venue[];
}

export function LazyVenueMap({ center, venues }: LazyVenueMapProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [MapComponent, setMapComponent] = useState<ComponentType<LazyVenueMapProps> | null>(null);

  useEffect(() => {
    const element = shellRef.current;
    if (!element || inView) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) {
          return;
        }
        setInView(true);
        observer.disconnect();
      },
      { threshold: 0.15 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [inView]);

  useEffect(() => {
    if (!inView || MapComponent) {
      return;
    }

    void import("@/components/map/VenueMap").then((module) => {
      setMapComponent(() => module.VenueMap);
    });
  }, [MapComponent, inView]);

  return (
    <div ref={shellRef}>
      {MapComponent ? (
        <MapComponent center={center} venues={venues} />
      ) : (
        <div className="nyx-card h-72 animate-pulse rounded-2xl bg-white/10 p-4">
          <div className="h-full rounded-xl border border-white/15" />
        </div>
      )}
    </div>
  );
}
