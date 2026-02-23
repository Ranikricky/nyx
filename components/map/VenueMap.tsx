"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import { env } from "@/lib/config/env";
import type { Venue } from "@/lib/domain/types";

export function VenueMap({ center, venues }: { center: [number, number]; venues: Venue[] }) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const hasMapToken = Boolean(env.NEXT_PUBLIC_MAPBOX_TOKEN);

  useEffect(() => {
    if (!mapRef.current || !hasMapToken) {
      return;
    }

    mapboxgl.accessToken = env.NEXT_PUBLIC_MAPBOX_TOKEN as string;

    const map = new mapboxgl.Map({
      container: mapRef.current,
      style: "mapbox://styles/mapbox/dark-v11",
      center,
      zoom: 11.4
    });

    venues.forEach((venue) => {
      const markerEl = document.createElement("div");
      markerEl.className = "h-3 w-3 rounded-full border border-white bg-[#FF007F] shadow-[0_0_20px_rgba(255,0,127,.8)]";
      new mapboxgl.Marker({ element: markerEl }).setLngLat([venue.lng, venue.lat]).addTo(map);
    });

    return () => map.remove();
  }, [center, hasMapToken, venues]);

  if (!hasMapToken) {
    return (
      <div className="nyx-card flex h-72 items-center justify-center rounded-2xl p-4 text-sm text-muted">
        Mapbox token missing. Showing list-only search in offline demo mode.
      </div>
    );
  }

  return <div ref={mapRef} className="h-72 w-full overflow-hidden rounded-2xl" />;
}
