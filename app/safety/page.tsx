export default function SafetyPage() {
  return (
    <section className="space-y-4">
      <div className="nyx-card p-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Safety + Privacy Center</p>
        <h1 className="nyx-title mt-1 text-3xl">Clear rules. Low ambiguity.</h1>
        <p className="mt-2 text-sm text-muted">
          NYX is real-time situational awareness. We collect only what is required to keep the feed truthful and safe.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="nyx-card p-4">
          <h2 className="nyx-title text-xl">Data We Use</h2>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted">
            <li>Phone OTP identity and Instagram handle for accountability.</li>
            <li>Clip metadata (server timestamp, duration, geolocation snapshot).</li>
            <li>Ephemeral chat metadata for abuse prevention and moderation.</li>
            <li>Trust signals derived from activity corroboration and report outcomes.</li>
          </ul>
        </section>

        <section className="nyx-card p-4">
          <h2 className="nyx-title text-xl">Consent Expectations</h2>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted">
            <li>Post only content captured now, in-app, with required permissions.</li>
            <li>Avoid exposing private personal data or exact private party addresses.</li>
            <li>Do not post non-consensual or harassment content.</li>
            <li>Abusive content may be removed and accounts can be shadowbanned or suspended.</li>
          </ul>
        </section>

        <section className="nyx-card p-4">
          <h2 className="nyx-title text-xl">Reports + Moderation SLA</h2>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted">
            <li>Critical safety reports: target response within 15 minutes.</li>
            <li>Abuse/spam reports: target response within 2 hours.</li>
            <li>False-report abuse is tracked and reduces reporter trust.</li>
            <li>Admin actions are logged for audit and post-incident review.</li>
          </ul>
        </section>

        <section className="nyx-card p-4">
          <h2 className="nyx-title text-xl">PII Minimization</h2>
          <ul className="mt-3 list-disc space-y-1 pl-4 text-sm text-muted">
            <li>Private party exact address is hidden unless RSVP is approved.</li>
            <li>UI surfaces use minimum identity: display name + Instagram handle.</li>
            <li>Outbound links are sanitized; suspicious links are blocked in chat.</li>
            <li>Security headers and permission policies are enabled globally.</li>
          </ul>
        </section>
      </div>
    </section>
  );
}
