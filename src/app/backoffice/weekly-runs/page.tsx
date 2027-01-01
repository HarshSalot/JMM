import Link from "next/link";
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

function statusClass(status: string) {
  switch (status) {
    case "completed":
      return "bg-emerald-100 text-emerald-800";
    case "completed_with_errors":
      return "bg-amber-100 text-amber-800";
    case "failed":
      return "bg-red-100 text-red-800";
    default:
      return "bg-slate-200 text-slate-700";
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
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Weekly matching runs
            </h1>

            <p className="mt-2 text-slate-600">
              Latest 50 scheduled reciprocal matching batches. Local and
              production runs use separate run keys.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/backoffice"
              className="rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
            >
              Admin dashboard
            </Link>

            <Link
              href="/backoffice/introductions"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
            >
              Introductions
            </Link>
          </div>
        </div>

        {runs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-slate-600">
            No weekly matching runs have been recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">
                    Run key
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Environment
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Started
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Completed
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Pairs checked
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Mutual pairs
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Introductions
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Sent / Failed
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Errors
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {runs.map((run) => (
                  <tr key={run.id} className="align-top">
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-slate-700">
                      {run.run_key}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                      {run.environment}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                          run.status
                        )}`}
                      >
                        {run.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      {formatDate(run.started_at)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      {formatDate(run.completed_at)}
                    </td>

                    <td className="px-4 py-4 text-right">
                      {run.pairs_evaluated}
                    </td>

                    <td className="px-4 py-4 text-right">
                      {run.candidate_pairs}
                    </td>

                    <td className="px-4 py-4 text-right font-semibold">
                      {run.introductions_created}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <span className="text-emerald-700">
                        {run.messages_sent}
                      </span>{" "}
                      /{" "}
                      <span className="text-red-700">
                        {run.messages_failed}
                      </span>
                    </td>

                    <td className="max-w-sm px-4 py-4 text-red-700">
                      {run.error_message ?? (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
