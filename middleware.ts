import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

function cspValue() {
  const supabaseHost = (() => {
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      return url ? new URL(url).origin : "";
    } catch {
      return "";
    }
  })();

  return [
    "default-src 'self'",
    `connect-src 'self' ${supabaseHost} https://api.mapbox.com https://events.mapbox.com wss:`,
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: data: https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests"
  ].join("; ");
}

export function middleware(_request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(self)");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-site");
  response.headers.set("Content-Security-Policy", cspValue());
  return response;
}

export const config = {
  matcher: "/((?!_next/static|_next/image|favicon.ico).*)"
};
