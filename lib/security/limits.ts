import {
  CHAT_RATE_LIMIT_COUNT,
  CHAT_RATE_LIMIT_WINDOW_MINUTES,
  CLIP_DAILY_CAP,
  CLIP_POST_COOLDOWN_MINUTES
} from "@/lib/config/constants";

export function hasClipCooldown(lastCreatedAt: string | null, now: Date = new Date()): boolean {
  if (!lastCreatedAt) {
    return false;
  }
  const elapsedMs = now.getTime() - new Date(lastCreatedAt).getTime();
  return elapsedMs < CLIP_POST_COOLDOWN_MINUTES * 60_000;
}

export function reachedDailyClipCap(clipsInLast24h: number): boolean {
  return clipsInLast24h >= CLIP_DAILY_CAP;
}

export function exceededChatRate(messageCountInWindow: number): boolean {
  return messageCountInWindow >= CHAT_RATE_LIMIT_COUNT;
}

export function chatWindowStart(now: Date = new Date()): string {
  return new Date(now.getTime() - CHAT_RATE_LIMIT_WINDOW_MINUTES * 60_000).toISOString();
}
