"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { NyxBrand } from "@/components/brand/NyxBrand";
import { hasSupabasePublicEnv, isOfflineDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/browser";

interface AuthGateProps {
  children: React.ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const offlineDemo = isOfflineDemoMode();
  const missingConfig = !offlineDemo && !hasSupabasePublicEnv();
  const supabase = useMemo(
    () => (offlineDemo || missingConfig ? null : createClient()),
    [missingConfig, offlineDemo]
  );
  const [loading, setLoading] = useState(!offlineDemo && !missingConfig);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [instagram, setInstagram] = useState("");
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(offlineDemo);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (offlineDemo || !supabase) {
      setIsAuthenticated(true);
      setLoading(false);
      return;
    }

    const run = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }
      setIsAuthenticated(true);

      const { data: profile } = await supabase
        .from("users_profile")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      setNeedsOnboarding(!profile);
      setLoading(false);
    };

    void run();
  }, [offlineDemo, supabase]);

  const sendOtp = async (event: FormEvent) => {
    if (!supabase) {
      return;
    }
    event.preventDefault();
    setError(null);
    const { error: authError } = await supabase.auth.signInWithOtp({ phone });
    if (authError) {
      setError(authError.message);
      return;
    }
    setSent(true);
  };

  const verifyOtp = async (event: FormEvent) => {
    if (!supabase) {
      return;
    }
    event.preventDefault();
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: "sms"
    });

    if (verifyError) {
      setError(verifyError.message);
      return;
    }

    setIsAuthenticated(true);
    setNeedsOnboarding(true);
  };

  const saveProfile = async (event: FormEvent) => {
    if (!supabase) {
      return;
    }
    event.preventDefault();
    setError(null);

    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Session expired. Login again.");
      return;
    }

    const { error: insertError } = await supabase.from("users_profile").upsert({
      id: user.id,
      phone,
      name,
      instagram_handle: instagram.replace(/^@/, ""),
      role: "user"
    });

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setNeedsOnboarding(false);
  };

  if (loading) {
    return (
      <div className="nyx-card p-6">
        <div className="mb-3">
          <NyxBrand compact />
        </div>
        Loading…
      </div>
    );
  }

  if (missingConfig) {
    return (
      <section className="nyx-card mx-auto mt-12 max-w-xl p-6 text-sm">
        <div className="mb-3">
          <NyxBrand compact />
        </div>
        <h2 className="text-xl font-semibold">Configuration required</h2>
        <p className="mt-2 text-muted">
          Supabase is not configured. Set `NEXT_PUBLIC_SUPABASE_URL` and
          `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or enable `NEXT_PUBLIC_DEMO_MODE=true`.
        </p>
      </section>
    );
  }

  if (offlineDemo) {
    return (
      <>
        <section className="nyx-card mb-4 p-4 text-sm text-muted">
          <div className="mb-2">
            <NyxBrand compact />
          </div>
          Offline demo mode is enabled. OTP and onboarding are bypassed.
        </section>
        {children}
      </>
    );
  }

  if (needsOnboarding) {
    return (
      <section className="nyx-card mx-auto mt-12 max-w-md p-6">
        <div className="mb-3">
          <NyxBrand compact />
        </div>
        <h2 className="mb-4 text-xl font-semibold">Complete onboarding</h2>
        <form onSubmit={saveProfile} className="space-y-3">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Name"
            required
            className="nyx-input w-full"
          />
          <input
            value={instagram}
            onChange={(event) => setInstagram(event.target.value)}
            placeholder="Instagram handle"
            required
            className="nyx-input w-full"
          />
          <button type="submit" className="nyx-interactive nyx-neon-btn-hot w-full rounded-xl px-4 py-2 text-white shadow-neon">
            Continue
          </button>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </form>
      </section>
    );
  }

  const renderLogin = !sent ? (
    <form onSubmit={sendOtp} className="space-y-3">
      <input
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder="+919999999999"
        required
        className="nyx-input w-full"
      />
      <button type="submit" className="nyx-interactive nyx-neon-btn-hot w-full rounded-xl px-4 py-2 text-white shadow-neon">
        Send OTP
      </button>
    </form>
  ) : (
    <form onSubmit={verifyOtp} className="space-y-3">
      <input
        value={otp}
        onChange={(event) => setOtp(event.target.value)}
        placeholder="6-digit OTP"
        required
        className="nyx-input w-full"
      />
      <button type="submit" className="nyx-interactive nyx-neon-btn-hot w-full rounded-xl px-4 py-2 text-white shadow-neon">
        Verify OTP
      </button>
    </form>
  );

  return (
    <>
      {!isAuthenticated ? (
        <section className="nyx-card mx-auto mt-12 max-w-md p-6">
          <div className="mb-3">
            <NyxBrand compact />
          </div>
          <h2 className="mb-2 text-xl font-semibold">Login with Phone OTP</h2>
          <p className="mb-4 text-sm text-muted">Instagram handle is required during onboarding.</p>
          {renderLogin}
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </section>
      ) : null}
      {isAuthenticated ? children : null}
    </>
  );
}
