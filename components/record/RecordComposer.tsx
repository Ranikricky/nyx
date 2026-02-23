"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/browser";
import type { EventItem, Party, Venue } from "@/lib/domain/types";

interface RecordComposerProps {
  cityId: string;
  venues: Venue[];
  events: EventItem[];
  parties: Party[];
}

type TargetType = "venue" | "event" | "party";

export function RecordComposer({ cityId, venues, events, parties }: RecordComposerProps) {
  const offlineDemo = isOfflineDemoMode();
  const supabase = useMemo(() => (offlineDemo ? null : createClient()), [offlineDemo]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startRef = useRef<number | null>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [targetType, setTargetType] = useState<TargetType>("venue");
  const [targetId, setTargetId] = useState<string>(venues[0]?.id ?? "");
  const [vibe, setVibe] = useState("packed");
  const [crowd, setCrowd] = useState<"low" | "med" | "high">("med");
  const [genre, setGenre] = useState("");
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [cameraDenied, setCameraDenied] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [safetyConsent, setSafetyConsent] = useState(false);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const ensureCamera = async (): Promise<boolean> => {
    if (streamRef.current) {
      return true;
    }
    setCameraStarting(true);
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraDenied(false);
      setCameraReady(true);
      return true;
    } catch {
      setCameraDenied(true);
      setError("Camera or mic permission denied. Enable access from browser settings.");
      return false;
    } finally {
      setCameraStarting(false);
    }
  };

  useEffect(() => {
    if (!recording) {
      return;
    }

    const timer = setInterval(() => {
      if (!startRef.current) {
        return;
      }
      const elapsed = Math.floor((Date.now() - startRef.current) / 1000);
      setSeconds(elapsed);
      if (elapsed >= 20 && recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
    }, 250);

    return () => clearInterval(timer);
  }, [recording]);

  const startRecording = async () => {
    const ready = await ensureCamera();
    if (!ready || !streamRef.current) {
      setError("Camera stream not available.");
      return;
    }

    setError(null);
    setStatus(null);
    setBlob(null);
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(streamRef.current, { mimeType: "video/webm" });
    recorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };

    recorder.onstop = () => {
      setRecording(false);
      setBlob(new Blob(chunks, { type: "video/webm" }));
    };

    startRef.current = Date.now();
    setSeconds(0);
    setRecording(true);
    recorder.start();
  };

  const stopRecording = () => {
    if (!recording || !recorderRef.current) return;
    if (seconds < 6) {
      setError("Minimum clip duration is 6 seconds.");
      return;
    }
    recorderRef.current.stop();
  };

  const postClip = async () => {
    if (!blob) {
      setError("Record a clip first.");
      return;
    }

    if (seconds < 6 || seconds > 20) {
      setError("Clip must be between 6 and 20 seconds.");
      return;
    }
    if (!targetId || !options.some((entry) => entry.id === targetId)) {
      setError("Choose a valid venue, event, or party before posting.");
      return;
    }
    if (!safetyConsent) {
      setError("Confirm consent and safety declaration before posting.");
      return;
    }

    setPosting(true);
    setError(null);
    setStatus(null);

    try {
      if (offlineDemo || !supabase) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        setBlob(null);
        setSeconds(0);
        setGenre("");
        setStatus("Demo pulse posted. In offline mode this is not persisted.");
        return;
      }

      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Login required.");
        return;
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10_000
        });
      });

      const fileName = `${user.id}/${Date.now()}.webm`;
      const { error: uploadError } = await supabase.storage.from("clips").upload(fileName, blob, {
        contentType: "video/webm",
        upsert: false
      });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const payload = {
        p_city_id: cityId,
        p_venue_id: targetType === "venue" ? targetId : null,
        p_event_id: targetType === "event" ? targetId : null,
        p_party_id: targetType === "party" ? targetId : null,
        p_video_path: fileName,
        p_duration_sec: seconds,
        p_tags: [vibe],
        p_crowd_level: crowd,
        p_genre: genre || null,
        p_post_lat: position.coords.latitude,
        p_post_lng: position.coords.longitude,
        p_post_accuracy_m: Math.round(position.coords.accuracy)
      };

      const { error: rpcError } = await supabase.rpc("create_clip", payload);
      if (rpcError) {
        setError(rpcError.message);
        return;
      }

      setBlob(null);
      setSeconds(0);
      setGenre("");
      setStatus("Pulse posted successfully.");
    } catch (reason) {
      const maybeGeoError = reason as GeolocationPositionError | undefined;
      if (maybeGeoError?.code === 1) {
        setError("Geolocation denied. Enable location permission to post.");
      } else {
        setError("Failed to capture geolocation. Posting requires location.");
      }
    } finally {
      setPosting(false);
    }
  };

  const options = targetType === "venue" ? venues : targetType === "event" ? events : parties;
  const noTargets = options.length === 0;

  return (
    <section className="space-y-4">
      <div className="nyx-card p-4 md:p-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Capture</p>
        <h1 className="nyx-title mt-1 text-3xl">Pulse what is happening now.</h1>
        <p className="mt-2 text-sm text-muted">Capture-only. 6-20 sec. Location required. No gallery uploads.</p>
      </div>

      <div className="nyx-card overflow-hidden p-3">
        <div className="relative">
          <video ref={videoRef} autoPlay muted playsInline className="h-[62vh] w-full rounded-2xl bg-black object-cover" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-4">
            <div className="flex items-center gap-2 text-xs text-white/90">
              <span className="rounded-full border border-white/40 px-2 py-1">Truth Signal</span>
              <span className="rounded-full border border-white/40 px-2 py-1">Server timestamp</span>
              <span className="rounded-full border border-white/40 px-2 py-1">Geo snapshot</span>
            </div>
          </div>
        </div>
      </div>
      {!cameraReady ? (
        <div className="nyx-card p-3">
          <button
            type="button"
            onClick={() => {
              void ensureCamera();
            }}
            disabled={cameraStarting}
            className="nyx-interactive nyx-neon-btn-hot rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            {cameraStarting ? "Enabling Camera..." : "Enable Camera + Mic"}
          </button>
        </div>
      ) : null}
      {cameraDenied ? (
        <p className="rounded-xl bg-white/10 px-3 py-2 text-sm text-muted">
          Camera access is blocked. Enable camera permissions in browser settings to record.
        </p>
      ) : null}

      <div className="nyx-card grid gap-3 p-4 md:grid-cols-2">
        <label className="text-sm">
          Post type
          <select
            className="nyx-input mt-1 w-full"
            value={targetType}
            onChange={(event) => {
              const value = event.target.value as TargetType;
              setTargetType(value);
              const list = value === "venue" ? venues : value === "event" ? events : parties;
              setTargetId(list[0]?.id ?? "");
            }}
          >
            <option value="venue">Venue</option>
            <option value="event">Event</option>
            <option value="party">Private Party</option>
          </select>
        </label>

        <label className="text-sm">
          Target
          <select
            className="nyx-input mt-1 w-full"
            value={targetId}
            onChange={(event) => setTargetId(event.target.value)}
            disabled={noTargets}
          >
            {options.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {"name" in entry ? entry.name : entry.title}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          Vibe
          <select
            value={vibe}
            onChange={(event) => setVibe(event.target.value)}
            className="nyx-input mt-1 w-full"
          >
            <option value="packed">Packed</option>
            <option value="chill">Chill</option>
            <option value="dance">Dance</option>
          </select>
        </label>

        <label className="text-sm">
          Crowd
          <select
            value={crowd}
            onChange={(event) => setCrowd(event.target.value as "low" | "med" | "high")}
            className="nyx-input mt-1 w-full"
          >
            <option value="low">Low</option>
            <option value="med">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="text-sm md:col-span-2">
          Genre (optional)
          <input
            value={genre}
            onChange={(event) => setGenre(event.target.value)}
            className="nyx-input mt-1 w-full"
            placeholder="House, Afro, Bollywood, Techno"
          />
        </label>
        <label className="nyx-panel flex items-start gap-2 rounded-xl p-3 text-xs md:col-span-2">
          <input
            type="checkbox"
            checked={safetyConsent}
            onChange={(event) => setSafetyConsent(event.target.checked)}
            className="mt-0.5"
          />
          <span className="text-muted">
            I confirm this clip is current, captured with consent where required, and does not expose private personal data.
          </span>
        </label>
      </div>
      {noTargets ? (
        <p className="rounded-xl bg-white/10 px-3 py-2 text-sm text-muted">
          No {targetType} options are currently available. Try another post type or add data first.
        </p>
      ) : null}

      <div className="nyx-card flex flex-wrap items-center gap-2 p-3">
        {!recording ? (
          <button
            type="button"
            onClick={startRecording}
            disabled={noTargets || cameraStarting}
            className="nyx-interactive nyx-neon-btn rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60"
          >
            Start Recording
          </button>
        ) : (
          <button type="button" onClick={stopRecording} className="nyx-interactive nyx-neon-btn rounded-xl px-4 py-2 text-sm font-semibold">
            Stop ({seconds}s)
          </button>
        )}

        <button
          type="button"
          onClick={postClip}
          disabled={!blob || posting || noTargets}
          className="nyx-interactive rounded-xl bg-white px-4 py-2 text-sm font-semibold disabled:opacity-60"
        >
          {posting ? "Posting…" : "Post Pulse"}
        </button>

        <p className="ml-auto text-xs text-muted">Limit: 6/day · Cooldown: 2 min</p>
      </div>

      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {status && <p className="rounded-xl bg-white/75 px-3 py-2 text-sm text-ink">{status}</p>}
    </section>
  );
}
