import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type LatestRun = {
  id: string;
  run_key: string;
  environment: string;
  status: string;
  introductions_created: number;
  messages_sent: number;
  messages_failed: number;
  started_at: string;
  completed_at: string | null;
};

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Toronto",
  }).format(new Date(value));
}

export default async function AdminPage() {
  const [
    activeProfiles,
    pendingIntroductions,
    mutualIntroductions,
    declinedIntroductions,
    failedIntroductions,
    failedMessages,
    latestRunResult,
  ] = await Promise.all([
    supabaseAdmin
      .from("persons")
      .select("id", { count: "exact", head: true })
      .eq("active", true),

    supabaseAdmin
      .from("match_introductions")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),

    supabaseAdmin
      .from("match_introductions")
      .select("id", { count: "exact", head: true })
      .eq("status", "mutual_yes"),

    supabaseAdmin
      .from("match_introductions")
      .select("id", { count: "exact", head: true })
      .eq("status", "declined"),

    supabaseAdmin
      .from("match_introductions")
      .select("id", { count: "exact", head: true })
      .eq("status", "send_failed"),

    supabaseAdmin
      .from("whatsapp_message_logs")
      .select("id", { count: "exact", head: true })
      .eq("status", "failed"),

    supabaseAdmin
      .from("weekly_match_runs")
      .select(
        "id, run_key, environment, status, introductions_created, messages_sent, messages_failed, started_at, completed_at"
      )
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const errors = [
    activeProfiles.error,
    pendingIntroductions.error,
    mutualIntroductions.error,
    declinedIntroductions.error,
    failedIntroductions.error,
    failedMessages.error,
    latestRunResult.error,
  ].filter(Boolean);

  const latestRun =
    (latestRunResult.data as LatestRun | null) ?? null;

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Backoffice dashboard
          </h1>

          <p className="mt-2 text-slate-600">
            Operational overview for Jain Match. This area is for
            administrators only.
          </p>
        </div>

        {errors.length > 0 && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {errors.map((databaseError) => (
              <div key={databaseError?.message}>
                Database error: {databaseError?.message}
              </div>
            ))}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Active profiles"
            value={activeProfiles.count ?? 0}
            href="/backoffice/profiles"
            linkLabel="Manage profiles"
          />

          <StatCard
            label="Pending introductions"
            value={pendingIntroductions.count ?? 0}
            href="/backoffice/introductions"
            linkLabel="Review introductions"
          />

          <StatCard
            label="Mutual Yes introductions"
            value={mutualIntroductions.count ?? 0}
            href="/backoffice/introductions"
            linkLabel="Review introductions"
          />

          <StatCard
            label="Declined introductions"
            value={declinedIntroductions.count ?? 0}
            href="/backoffice/introductions"
            linkLabel="Review introductions"
          />

          <StatCard
            label="Failed introductions"
            value={failedIntroductions.count ?? 0}
            href="/backoffice/introductions"
            linkLabel="Retry consent"
          />

          <StatCard
            label="Failed WhatsApp messages"
            value={failedMessages.count ?? 0}
            href="/backoffice/messages"
            linkLabel="Message history"
          />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">
                Latest weekly run
              </h2>

              <Link
                href="/backoffice/weekly-runs"
                className="text-sm font-semibold text-emerald-700 hover:underline"
              >
                All weekly runs
              </Link>
            </div>

            {latestRun ? (
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <Detail label="Run key" value={latestRun.run_key} />
                <Detail
                  label="Environment"
                  value={latestRun.environment}
                />
                <Detail label="Status" value={latestRun.status} />
                <Detail
                  label="Started"
                  value={formatDate(latestRun.started_at)}
                />
                <Detail
                  label="Completed"
                  value={formatDate(latestRun.completed_at)}
                />
                <Detail
                  label="Introductions created"
                  value={String(latestRun.introductions_created)}
                />
                <Detail
                  label="Messages sent / failed"
                  value={`${latestRun.messages_sent} / ${latestRun.messages_failed}`}
                />
              </dl>
            ) : (
              <p className="mt-4 text-slate-600">
                No weekly matching run has been recorded yet. The
                protected Cron route creates the first run.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              Operational pages
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Jump to the screen needed for the next action.
            </p>

            <nav className="mt-4 grid gap-3 sm:grid-cols-2">
              <PageLink href="/backoffice/profiles" label="Profiles" />
              <PageLink href="/backoffice/matches" label="Mutual matching" />
              <PageLink
                href="/backoffice/introductions"
                label="Introductions & retries"
              />
              <PageLink href="/backoffice/messages" label="Message history" />
              <PageLink href="/backoffice/weekly-runs" label="Weekly runs" />
              <PageLink href="/backoffice/database" label="Database overview" />
            </nav>

            <div className="mt-5 rounded-lg bg-slate-50 p-4 text-xs text-slate-600">
              <p className="font-semibold text-slate-700">
                Scheduled jobs (UTC)
              </p>
              <p className="mt-1">
                Weekly matching: Sunday 05:00 UTC (10:30 AM India)
              </p>
              <p className="mt-1">
                Expiry maintenance: daily 04:30 UTC
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
  href,
  linkLabel,
}: {
  label: string;
  value: number;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-slate-600">{label}</p>

      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </p>

      <Link
        href={href}
        className="mt-3 inline-block text-sm font-semibold text-emerald-700 hover:underline"
      >
        {linkLabel} →
      </Link>
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words font-semibold text-slate-900">
        {value}
      </dd>
    </div>
  );
}

function PageLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-emerald-300 hover:bg-emerald-50"
    >
      {label}
    </Link>
  );
}
