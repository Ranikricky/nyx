import { Suspense } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { HomeFeed } from "@/components/feed/HomeFeed";
import { getLaunchCity } from "@/lib/server/city";

export default async function HomePage() {
  const city = await getLaunchCity();

  if (!city) {
    return <div className="nyx-card p-6">Launch city is not configured.</div>;
  }

  return (
    <AuthGate>
      <Suspense fallback={<div className="nyx-card p-6 text-sm text-muted">Loading live feed...</div>}>
        <HomeFeed city={city} />
      </Suspense>
    </AuthGate>
  );
}
