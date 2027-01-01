import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type MessageLog = {
  id: string;
  recipient_person_id: string;
  candidate_person_id: string;
  match_score: number;
  status: "pending" | "sent" | "failed";
  template_name: string;
  recipient_phone_last4: string;
  meta_message_id: string | null;
  error_message: string | null;
  created_at: string;
  sent_at: string | null;
};

type PersonSummary = {
  id: string;
  profile_code: string;
  full_name: string;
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

function statusClass(status: MessageLog["status"]) {
  switch (status) {
    case "sent":
      return "bg-green-100 text-green-800";
    case "failed":
      return "bg-red-100 text-red-800";
    default:
      return "bg-yellow-100 text-yellow-800";
  }
}

export default async function MessagesPage() {
  const [logsResult, peopleResult] = await Promise.all([
    supabaseAdmin
      .from("whatsapp_message_logs")
      .select(
        `
          id,
          recipient_person_id,
          candidate_person_id,
          match_score,
          status,
          template_name,
          recipient_phone_last4,
          meta_message_id,
          error_message,
          created_at,
          sent_at
        `,
      )
      .order("created_at", { ascending: false })
      .limit(100),

    supabaseAdmin
      .from("persons")
      .select("id, profile_code, full_name"),
  ]);

  if (logsResult.error) {
    throw new Error(logsResult.error.message);
  }

  if (peopleResult.error) {
    throw new Error(peopleResult.error.message);
  }

  const logs = (logsResult.data ?? []) as MessageLog[];
  const people = (peopleResult.data ?? []) as PersonSummary[];

  const peopleById = new Map(
    people.map((person) => [person.id, person]),
  );

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              WhatsApp message history
            </h1>

            <p className="mt-2 text-slate-600">
              Latest 100 message attempts. Full phone numbers and message
              contents are not stored here.
            </p>
          </div>

          <Link
            href="/backoffice/matches"
            className="rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700"
          >
            Back to matches
          </Link>
        </div>

        {logs.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-slate-600">
            No WhatsApp messages have been attempted yet.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">
                    Attempted
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Recipient
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Candidate
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Score
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const recipient = peopleById.get(
                    log.recipient_person_id,
                  );

                  const candidate = peopleById.get(
                    log.candidate_person_id,
                  );

                  return (
                    <tr key={log.id} className="align-top">
                      <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                        {formatDate(log.created_at)}
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-900">
                          {recipient?.full_name ?? "Deleted profile"}
                        </div>
                        <div className="text-slate-500">
                          {recipient?.profile_code ?? "—"}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-medium text-slate-900">
                          {candidate?.full_name ?? "Deleted profile"}
                        </div>
                        <div className="text-slate-500">
                          {candidate?.profile_code ?? "—"}
                        </div>
                      </td>

                      <td className="px-4 py-4 font-semibold">
                        {log.match_score}%
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                        •••• {log.recipient_phone_last4}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(
                            log.status,
                          )}`}
                        >
                          {log.status}
                        </span>
                      </td>

                      <td className="max-w-sm px-4 py-4 text-slate-600">
                        {log.error_message ? (
                          <span className="text-red-700">
                            {log.error_message}
                          </span>
                        ) : log.meta_message_id ? (
                          <span title={log.meta_message_id}>
                            Meta ID: …
                            {log.meta_message_id.slice(-16)}
                          </span>
                        ) : (
                          "Waiting for result"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}