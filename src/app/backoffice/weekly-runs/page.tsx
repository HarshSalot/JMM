import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  EmptyState,
  StatusBadge,
  formatDateTime,
} from "@/components/backoffice/ui";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type WeeklyRun = {
  id: string;
  run_key: string;
  environment: string;
  status: string;
  pairs_evaluated: number;
  candidate_pairs: number;
  introductions_created: number;
  messages_sent: number;
  messages_failed: number;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
};

function statusTone(
  status: string
): "emerald" | "amber" | "red" | "slate" {
  switch (status) {
    case "completed":
      return "emerald";
    case "completed_with_errors":
      return "amber";
    case "failed":
      return "red";
    default:
      return "slate";
  }
}

export default async function WeeklyRunsPage() {
  const { data, error } = await supabaseAdmin
    .from("weekly_match_runs")
    .select(
      "id, run_key, environment, status, pairs_evaluated, candidate_pairs, introductions_created, messages_sent, messages_failed, error_message, started_at, completed_at"
    )
    .order("started_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  const runs = (data ?? []) as WeeklyRun[];

  return (
    <BackofficeShell
      title="Weekly Runs"
      description="Latest 50 scheduled reciprocal matching batches. Local and production runs use separate run keys."
    >
      {runs.length === 0 ? (
        <EmptyState
          title="No weekly runs yet"
          description="No weekly matching runs have been recorded yet."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <Heading>Run key</Heading>
                  <Heading>Environment</Heading>
                  <Heading>Status</Heading>
                  <Heading>Started</Heading>
                  <Heading>Completed</Heading>
                  <Heading className="text-right">
                    Pairs checked
                  </Heading>
                  <Heading className="text-right">
                    Mutual pairs
                  </Heading>
                  <Heading className="text-right">
                    Introductions
                  </Heading>
                  <Heading className="text-right">
                    Sent / Failed
                  </Heading>
                  <Heading>Errors</Heading>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {runs.map((run) => (
                  <tr
                    key={run.id}
                    className="align-top transition-colors hover:bg-slate-50/70"
                  >
                    <Cell className="whitespace-nowrap font-mono text-xs text-slate-700">
                      {run.run_key}
                    </Cell>

                    <Cell className="whitespace-nowrap text-slate-700">
                      {run.environment}
                    </Cell>

                    <Cell className="whitespace-nowrap">
                      <StatusBadge
                        tone={statusTone(run.status)}
                      >
                        {run.status}
                      </StatusBadge>
                    </Cell>

                    <Cell className="whitespace-nowrap text-slate-600">
                      {formatDateTime(run.started_at)}
                    </Cell>

                    <Cell className="whitespace-nowrap text-slate-600">
                      {formatDateTime(run.completed_at)}
                    </Cell>

                    <Cell className="px-5 py-4 text-right text-sm text-slate-700">
                      {run.pairs_evaluated}
                    </Cell>

                    <Cell className="px-5 py-4 text-right text-sm text-slate-700">
                      {run.candidate_pairs}
                    </Cell>

                    <Cell className="px-5 py-4 text-right text-sm font-semibold text-slate-900">
                      {run.introductions_created}
                    </Cell>

                    <Cell className="whitespace-nowrap px-5 py-4 text-right text-sm">
                      <span className="font-semibold text-emerald-700">
                        {run.messages_sent}
                      </span>{" "}
                      /{" "}
                      <span className="font-semibold text-red-700">
                        {run.messages_failed}
                      </span>
                    </Cell>

                    <Cell className="max-w-sm whitespace-normal text-red-700">
                      {run.error_message ?? (
                        <span className="text-slate-400">—</span>
                      )}
                    </Cell>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </BackofficeShell>
  );
}

function Heading({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`whitespace-nowrap px-5 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

function Cell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`px-5 py-4 text-sm text-slate-700 ${className}`}>
      {children}
    </td>
  );
}
