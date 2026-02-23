"use client";

import { useMemo, useState } from "react";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/browser";

interface PartyActionsProps {
  partyId: string;
  initialStatus: "requested" | "approved" | "denied" | null;
  isHost: boolean;
  allowAttendeePosts: boolean;
}

export function PartyActions({ partyId, initialStatus, isHost, allowAttendeePosts }: PartyActionsProps) {
  const offline = isOfflineDemoMode();
  const supabase = useMemo(() => {
    if (offline) return null;
    try {
      return createClient();
    } catch {
      return null;
    }
  }, [offline]);

  const [status, setStatus] = useState<"requested" | "approved" | "denied" | null>(initialStatus);
  const [locked, setLocked] = useState(false);
  const [attendeePosts, setAttendeePosts] = useState(allowAttendeePosts);
  const [note, setNote] = useState<string | null>(null);

  const requestRsvp = async () => {
    setNote(null);
    if (offline || !supabase) {
      setStatus("requested");
      setNote("RSVP request sent. Host is reviewing.");
      return;
    }

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      setNote("Login required to request RSVP.");
      return;
    }

    const { error } = await supabase.from("rsvps").upsert(
      {
        party_id: partyId,
        user_id: user.id,
        status: "requested"
      },
      { onConflict: "party_id,user_id" }
    );

    if (error) {
      setNote(error.message);
      return;
    }

    setStatus("requested");
    setNote("RSVP request sent.");
  };

  return (
    <section className="nyx-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">RSVP + Access</p>
          <h3 className="nyx-title text-xl text-ink">Private Party Controls</h3>
        </div>
        <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs text-muted">
          Status: {status ?? "none"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={requestRsvp}
          className="nyx-interactive nyx-neon-btn-hot rounded-full px-3 py-1.5 font-semibold"
        >
          Request RSVP
        </button>
        <span className="nyx-panel px-3 py-1.5">Attendee posts: {attendeePosts ? "ON" : "OFF"}</span>
        <span className="nyx-panel px-3 py-1.5">Party chat: {locked ? "LOCKED" : "OPEN"}</span>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <div className="nyx-panel rounded-xl p-2.5 text-xs">
          <p className="font-semibold text-ink">Pool Parties</p>
          <p className="mt-1 text-muted">Use dedicated pool-party filter for water + day-to-night scenes.</p>
        </div>
        <div className="nyx-panel rounded-xl p-2.5 text-xs">
          <p className="font-semibold text-ink">Meet New People</p>
          <p className="mt-1 text-muted">Opt-in social energy mode to discover open, friendly rooms nearby.</p>
        </div>
        <div className="nyx-panel rounded-xl p-2.5 text-xs">
          <p className="font-semibold text-ink">Experiences + Sparks</p>
          <p className="mt-1 text-muted">Subtle connection vibes: shared activities, not explicit dating UX.</p>
        </div>
      </div>

      {isHost ? (
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setLocked((v) => !v);
              setNote(`Chat ${!locked ? "locked" : "unlocked"} by host.`);
            }}
            className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-3 py-1.5"
          >
            {locked ? "Unlock Chat" : "Lock Chat"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAttendeePosts((v) => !v);
              setNote(`Attendee posting ${!attendeePosts ? "enabled" : "disabled"}.`);
            }}
            className="nyx-interactive rounded-full border border-white/30 bg-white/10 px-3 py-1.5"
          >
            Toggle Attendee Posts
          </button>
        </div>
      ) : null}

      {note ? <p className="mt-2 text-xs text-muted">{note}</p> : null}
    </section>
  );
}
