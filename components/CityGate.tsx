import { NyxBrand } from "@/components/brand/NyxBrand";

export function CityGate() {
  return (
    <section className="nyx-card mt-8 overflow-hidden p-8 text-center">
      <div className="mb-3 flex justify-center">
        <NyxBrand compact />
      </div>
      <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-muted">Phase 1 City Lock</p>
      <h2 className="nyx-title text-3xl text-ink">Nyx is live in Gurgaon only.</h2>
      <p className="mx-auto mt-3 max-w-xl text-sm text-muted">
        Move inside Gurgaon radius to unlock live pulses. Phase 2 multi-city rollout is already wired in data architecture.
      </p>
    </section>
  );
}
