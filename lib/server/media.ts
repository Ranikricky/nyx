import { env } from "@/lib/config/env";

const demoVideos = [
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4"
];

export function resolveVideoUrl(videoPath: string, index = 0): string {
  if (videoPath.startsWith("http://") || videoPath.startsWith("https://")) {
    return videoPath;
  }
  if (videoPath.startsWith("demo://") || videoPath.startsWith("demo/")) {
    return demoVideos[index % demoVideos.length];
  }
  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    return demoVideos[index % demoVideos.length];
  }
  return `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/clips/${videoPath}`;
}

export function demoModeEnabled(): boolean {
  return Boolean(env.NEXT_PUBLIC_DEMO_MODE);
}
