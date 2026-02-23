import { z } from "zod";
import { CLIP_DURATION_MAX, CLIP_DURATION_MIN } from "@/lib/config/constants";

export const otpRequestSchema = z.object({
  phone: z.string().regex(/^\+[1-9]\d{9,14}$/)
});

export const otpVerifySchema = z.object({
  phone: z.string().regex(/^\+[1-9]\d{9,14}$/),
  token: z.string().length(6)
});

export const onboardingSchema = z.object({
  name: z.string().min(2).max(60),
  instagram_handle: z.string().regex(/^[A-Za-z0-9._]{2,30}$/)
});

export const createClipSchema = z.object({
  cityId: z.string().uuid(),
  venueId: z.string().uuid().nullable(),
  eventId: z.string().uuid().nullable(),
  partyId: z.string().uuid().nullable(),
  videoPath: z.string().min(5),
  durationSec: z.number().int().min(CLIP_DURATION_MIN).max(CLIP_DURATION_MAX),
  tags: z.array(z.string().min(1).max(16)).max(8),
  crowdLevel: z.enum(["low", "med", "high"]),
  genre: z.string().max(30).nullable(),
  postLat: z.number().min(-90).max(90),
  postLng: z.number().min(-180).max(180),
  postAccuracyM: z.number().positive().max(500)
});

export const sendChatSchema = z.object({
  roomId: z.string().uuid(),
  messageText: z.string().min(1).max(280)
});
