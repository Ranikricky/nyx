import type { FeedClip, NightPlan, PredictionCard, ReopenTrigger, TonightMission, TrustExplanation } from "@/lib/domain/types";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function confidenceBand(signalCount: number): "low" | "medium" | "high" {
  if (signalCount >= 4) return "high";
  if (signalCount >= 2) return "medium";
  return "low";
}

export function buildTrustExplanation(clip: FeedClip, repetitiveUserPosts: number): TrustExplanation {
  const reasons: string[] = [];
  const anomalies: string[] = [];
  let signalCount = 0;

  if (clip.post_velocity_60m >= 4) {
    reasons.push("Multiple fresh posts corroborate this pulse.");
    signalCount += 1;
  }
  if (clip.chat_velocity_60m >= 3) {
    reasons.push("Live room activity confirms current momentum.");
    signalCount += 1;
  }
  if (clip.distance_m <= 1500) {
    reasons.push("Near-you signal reduces decision risk.");
    signalCount += 1;
  }
  if (clip.verified_badge) {
    reasons.push("Posted by a verified operator/host.");
    signalCount += 1;
  }

  if (clip.post_velocity_60m >= 9 || clip.chat_velocity_60m >= 11) {
    anomalies.push("Velocity spike detected: verify with one more pulse before committing.");
  }
  if (clip.venue_id && clip.distance_m > 4500) {
    anomalies.push("Location inconsistency risk: clip is far from your current area.");
  }
  if (repetitiveUserPosts >= 3) {
    anomalies.push("Repetitive posting pattern detected from this account.");
  }

  const score = clamp(clip.trust_score, 0.2, 2);
  if (!reasons.length) {
    reasons.push("Limited corroboration signals available right now.");
  }

  return {
    score,
    confidence: confidenceBand(signalCount),
    reasons: reasons.slice(0, 3),
    anomalies: anomalies.slice(0, 2)
  };
}

export function enrichFeedWithTrustGraph(clips: FeedClip[]): FeedClip[] {
  const countByUser = clips.reduce<Record<string, number>>((acc, clip) => {
    const key = clip.instagram_handle || clip.user_name;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  return clips.map((clip) => {
    const repetitive = countByUser[clip.instagram_handle || clip.user_name] ?? 0;
    return { ...clip, trust_explanation: buildTrustExplanation(clip, repetitive) };
  });
}

function trajectoryForClip(clip: FeedClip): "rising" | "steady" | "cooling" {
  const momentum = clip.post_velocity_60m + clip.chat_velocity_60m * 0.75;
  if (momentum >= 10) return "rising";
  if (momentum >= 5) return "steady";
  return "cooling";
}

export function buildPredictionCards(clips: FeedClip[]): PredictionCard[] {
  if (clips.length < 3) {
    return [
      {
        id: "sparse",
        title: "Signal still forming",
        crowd_trajectory: "steady",
        queue_likelihood: "medium",
        vibe_shift_probability: 0.32,
        confidence_low: 0.2,
        confidence_high: 0.46,
        sparse: true
      }
    ];
  }

  return clips.slice(0, 3).map((clip) => {
    const traj = trajectoryForClip(clip);
    const queueRaw = clip.crowd_level === "high" ? "high" : clip.crowd_level === "med" ? "medium" : "low";
    const vibeShift = clamp((clip.chat_velocity_60m + clip.post_velocity_60m) / 24, 0.1, 0.9);
    const confidence = clamp((clip.post_velocity_60m + clip.chat_velocity_60m + clip.trust_score * 4) / 26, 0.25, 0.92);
    const margin = clamp(0.22 - confidence * 0.12, 0.08, 0.2);

    return {
      id: clip.id,
      title: clip.venue_name ?? "Area Pulse",
      crowd_trajectory: traj,
      queue_likelihood: queueRaw,
      vibe_shift_probability: vibeShift,
      confidence_low: clamp(confidence - margin, 0.1, 0.95),
      confidence_high: clamp(confidence + margin, 0.1, 0.97),
      sparse: false
    };
  });
}

export function buildNightPlan(clips: FeedClip[]): NightPlan {
  const sorted = [...clips].sort((a, b) => b.heat_score - a.heat_score);
  const now = sorted[0]?.venue_name ?? "Wait for next verified pulse";
  const next = sorted[1]?.venue_name ?? now;
  const fallback = sorted[2]?.venue_name ?? "Open Radar and check nearby surge";
  const rationale =
    sorted.length >= 2
      ? "Plan balances momentum, proximity, and trust corroboration."
      : "Sparse live data. Use this as provisional plan and re-check in 10 minutes.";

  return { now, next, fallback, rationale };
}

export function buildTonightMissions(clips: FeedClip[]): TonightMission[] {
  const uniqueVibes = new Set(clips.map((clip) => clip.venue_category?.toLowerCase()).filter(Boolean)).size;
  const highTrustPulse = clips.some((clip) => clip.trust_score >= 1.2);
  const liveRoomEligible = clips.some((clip) => clip.chat_velocity_60m > 0);

  return [
    {
      key: "discover_two_vibes",
      title: "Discover 2 vibes",
      description: "Check two different vibe categories tonight.",
      progress: clamp(uniqueVibes, 0, 2),
      target: 2,
      completed: uniqueVibes >= 2
    },
    {
      key: "one_high_trust_pulse",
      title: "Spot one high-trust pulse",
      description: "Open at least one pulse with high trust confidence.",
      progress: highTrustPulse ? 1 : 0,
      target: 1,
      completed: highTrustPulse
    },
    {
      key: "join_live_room",
      title: "Join one live room",
      description: "Jump into one active venue/event/party chat for intel.",
      progress: liveRoomEligible ? 1 : 0,
      target: 1,
      completed: liveRoomEligible
    }
  ];
}

export function buildReopenTriggers(clips: FeedClip[]): ReopenTrigger[] {
  const triggers: ReopenTrigger[] = [];
  const top = clips[0];
  if (top && top.post_velocity_60m >= 7) {
    triggers.push({
      id: "momentum-spike",
      title: "Momentum spike nearby",
      detail: `${top.venue_name ?? "A nearby spot"} is accelerating fast in the last 10 minutes.`,
      severity: "high"
    });
  }
  if (clips.some((clip) => clip.trust_score >= 1.25 && clip.distance_m <= 2200)) {
    triggers.push({
      id: "trusted-surge",
      title: "Trusted surge in range",
      detail: "A high-confidence pulse is active close to you.",
      severity: "medium"
    });
  }
  if (clips.filter((clip) => clip.tags.some((tag) => /social|experience|spark/i.test(tag))).length >= 3) {
    triggers.push({
      id: "social-density",
      title: "Social density rising",
      detail: "Meet/experience/spark signals are stacking in public rooms.",
      severity: "low"
    });
  }
  return triggers.slice(0, 3);
}
