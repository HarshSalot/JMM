import Link from "next/link";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  Alert,
  Card,
  StatCard,
  StatusBadge,
  formatDateTime,
} from "@/components/backoffice/ui";
import { ArrowRightIcon } from "@/components/site/icons";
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

const OPERATIONAL_PAGES = [
  {
    href: "/backoffice/profiles",
    label: "Manage Profiles",
    description: "Profiles, overview, filters and status.",
  },
  {
    href: "/backoffice/matches",
    label: "Find Matches",
    description: "Rank candidates and send recommendations.",
  },
  {
    href: "/backoffice/introductions",
    label: "Match Tracker",
    description: "Consent responses and retries.",
  },
  {
    href: "/backoffice/messages",
    label: "Message History",
    description: "WhatsApp delivery attempts.",
  },
  {
    href: "/backoffice/weekly-runs",
    label: "Weekly Runs",
    description: "Scheduled matching batches.",
  },
];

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
    <BackofficeShell
      home
      title="Backoffice dashboard"
      description="Operational overview for Jain Match. This area is for administrators only."
    >
      {errors.length > 0 && (
        <Alert tone="error">
          {errors.map((databaseError) => (
            <div key={databaseError?.message}>
              Database error: {databaseError?.message}
            </div>
          ))}
        </Alert>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Active profiles"
          value={activeProfiles.count ?? 0}
          href="/backoffice/profiles"
          linkLabel="Manage Profiles"
        />

        <StatCard
          label="Pending introductions"
          value={pendingIntroductions.count ?? 0}
          href="/backoffice/introductions"
          linkLabel="Open Match Tracker"
        />

        <StatCard
          label="Mutual Yes introductions"
          value={mutualIntroductions.count ?? 0}
          href="/backoffice/introductions"
          linkLabel="Open Match Tracker"
        />

        <StatCard
          label="Declined introductions"
          value={declinedIntroductions.count ?? 0}
          href="/backoffice/introductions"
          linkLabel="Open Match Tracker"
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
          linkLabel="Message History"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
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
                value={formatDateTime(latestRun.started_at)}
              />
              <Detail
                label="Completed"
                value={formatDateTime(latestRun.completed_at)}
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
            <p className="mt-4 text-sm leading-6 text-slate-600">
              No weekly matching run has been recorded yet. The
              protected Cron route creates the first run.
            </p>
          )}

          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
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
        </Card>

        <Card>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Operational pages
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Jump to the screen needed for the next action.
          </p>

          <nav className="mt-4 grid gap-3 sm:grid-cols-2">
            {OPERATIONAL_PAGES.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/60"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900 group-hover:text-emerald-800">
                    {page.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                    {page.description}
                  </span>
                </span>

                <ArrowRightIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-700" />
              </Link>
            ))}
          </nav>

          <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
            <StatusBadge tone="emerald">Live</StatusBadge>
            Data shown is from the connected Supabase project.
          </div>
        </Card>
      </section>
    </BackofficeShell>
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
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
      </dt>
      <dd className="mt-0.5 break-words font-semibold text-slate-900">
        {value}
      </dd>
    </div>
  );
}
