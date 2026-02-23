"use client";

import { useEffect, useMemo, useState } from "react";
import { demoFeedClips, demoReports } from "@/lib/demo/data";
import { isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/browser";

interface ReportItem {
  id: string;
  target_type: string;
  target_id: string;
  reason: string;
  status: string;
  created_at: string;
}

interface ClipItem {
  id: string;
  user_id: string;
  video_path: string;
  soft_deleted: boolean;
}

interface TrustDiagnostic {
  clip_id: string;
  venue_name: string | null;
  user_name: string;
  trust_score: number;
  confidence: "low" | "medium" | "high";
  anomalies: string[];
  open_reports: number;
}

export function AdminPanel() {
  const offlineDemo = isOfflineDemoMode();
  const supabase = useMemo(() => (offlineDemo ? null : createClient()), [offlineDemo]);
  const [allowed, setAllowed] = useState(false);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [clips, setClips] = useState<ClipItem[]>([]);
  const [diagnostics, setDiagnostics] = useState<TrustDiagnostic[]>([]);

  useEffect(() => {
    if (offlineDemo || !supabase) {
      setAllowed(true);
      setReports(demoReports as ReportItem[]);
      setClips(
        demoFeedClips().map((clip) => ({
          id: clip.id,
          user_id: clip.instagram_handle,
          video_path: clip.video_path,
          soft_deleted: false
        }))
      );
      setDiagnostics(
        demoFeedClips()
          .slice(0, 8)
          .map((clip) => ({
            clip_id: clip.id,
            venue_name: clip.venue_name,
            user_name: clip.user_name,
            trust_score: clip.trust_score,
            confidence: clip.trust_score >= 1.2 ? "high" : clip.trust_score >= 0.95 ? "medium" : "low",
            anomalies: clip.post_velocity_60m >= 8 ? ["Velocity spike"] : [],
            open_reports: demoReports.filter((report) => report.target_id === clip.id && report.status !== "closed").length
          }))
      );
      return;
    }

    const run = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase.from("users_profile").select("role").eq("id", user.id).maybeSingle();
      if (profile?.role !== "admin") return;

      setAllowed(true);
      const [{ data: reportData }, { data: clipData }, cityResponse] = await Promise.all([
        supabase.from("reports").select("id,target_type,target_id,reason,status,created_at").order("created_at", { ascending: false }).limit(50),
        supabase.from("clips").select("id,user_id,video_path,soft_deleted").order("created_at", { ascending: false }).limit(50),
        fetch("/api/city", { cache: "no-store" })
      ]);

      setReports((reportData as ReportItem[]) ?? []);
      setClips((clipData as ClipItem[]) ?? []);
      const cityJson = (await cityResponse.json()) as { city: { id: string } | null };
      if (cityJson.city?.id) {
        const diagnosticsResponse = await fetch(`/api/admin/trust-diagnostics?cityId=${cityJson.city.id}`, { cache: "no-store" });
        if (diagnosticsResponse.ok) {
          const diagnosticsJson = (await diagnosticsResponse.json()) as { diagnostics: TrustDiagnostic[] };
          setDiagnostics(diagnosticsJson.diagnostics ?? []);
        }
      }
    };

    void run();
  }, [offlineDemo, supabase]);

  const softDeleteClip = async (clipId: string) => {
    if (offlineDemo || !supabase) {
      setClips((prev) => prev.map((clip) => (clip.id === clipId ? { ...clip, soft_deleted: true } : clip)));
      return;
    }
    const { error } = await supabase.rpc("admin_soft_delete_clip", { p_clip_id: clipId });
    if (!error) {
      setClips((prev) => prev.map((clip) => (clip.id === clipId ? { ...clip, soft_deleted: true } : clip)));
    }
  };

  const shadowBan = async (userId: string) => {
    if (offlineDemo || !supabase) return;
    await supabase.rpc("admin_toggle_shadowban", { p_user_id: userId, p_enabled: true });
  };

  const redactPath = (path: string) => {
    if (!path) return "";
    const parts = path.split("/");
    const tail = parts[parts.length - 1] ?? "";
    return `.../${tail}`;
  };

  if (!allowed) {
    return <div className="nyx-card p-4">Admin only.</div>;
  }

  return (
    <section className="space-y-4">
      <div className="nyx-card p-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Governance</p>
        <h1 className="nyx-title mt-1 text-3xl">Operations Console</h1>
        <p className="mt-2 text-sm text-muted">Moderation, trust controls, and audit-driven decisions.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="nyx-card p-4 lg:col-span-2">
          <h2 className="nyx-title text-xl">Reports Queue</h2>
          <div className="mt-3 space-y-2">
            {reports.map((report) => (
              <div key={report.id} className="nyx-panel rounded-xl p-3 text-sm">
                <p className="font-semibold text-ink">{report.target_type}</p>
                <p className="text-muted">{report.reason}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted">{report.status}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="nyx-card p-4 lg:col-span-3">
          <h2 className="nyx-title text-xl">Recent Clips</h2>
          <div className="mt-3 space-y-2">
            {clips.map((clip) => (
              <div key={clip.id} className="nyx-panel flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-sm">
                <p className="max-w-[42ch] truncate text-ink">{redactPath(clip.video_path)}</p>
                <div className="flex gap-2">
                  <button type="button" className="nyx-interactive rounded-lg bg-white px-3 py-1.5" onClick={() => shadowBan(clip.user_id)}>
                    Shadowban User
                  </button>
                  <button
                    type="button"
                    disabled={clip.soft_deleted}
                    className="nyx-interactive nyx-neon-btn rounded-lg px-3 py-1.5 text-white disabled:opacity-50"
                    onClick={() => softDeleteClip(clip.id)}
                  >
                    {clip.soft_deleted ? "Deleted" : "Soft-delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="nyx-card p-4">
        <h2 className="nyx-title text-xl">Trust Diagnostics</h2>
        <p className="mt-1 text-sm text-muted">Anomaly flags and trust explainability for moderation triage.</p>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {diagnostics.map((diag) => (
            <div key={diag.clip_id} className="nyx-panel rounded-xl p-3 text-xs">
              <p className="font-semibold text-ink">{diag.venue_name ?? "Area Pulse"} · {diag.user_name}</p>
              <p className="mt-0.5 text-muted">
                Trust {diag.trust_score.toFixed(2)} · Confidence {diag.confidence} · Open reports {diag.open_reports}
              </p>
              {diag.anomalies.length ? (
                <p className="mt-1 text-[#ffd4ea]">Anomalies: {diag.anomalies.join(" • ")}</p>
              ) : (
                <p className="mt-1 text-muted">No anomaly flags.</p>
              )}
            </div>
          ))}
          {!diagnostics.length ? <p className="text-sm text-muted">No diagnostics available yet.</p> : null}
        </div>
      </div>
    </section>
  );
}
