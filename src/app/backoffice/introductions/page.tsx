import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { retryConsent, retryContactShare } from "./actions";

export const dynamic = "force-dynamic";

const MAX_RETRIES = 3;

type PageProps = {
  searchParams: Promise<{
    message?: string;
    error?: string;
  }>;
};

type Introduction = {
  id: string;
  person_a_id: string;
  person_b_id: string;
  match_score: number;
  status: string;
  source: string;
  person_a_response: string;
  person_b_response: string;
  person_a_message_id: string | null;
  person_b_message_id: string | null;
  person_a_contact_message_id: string | null;
  person_b_contact_message_id: string | null;
  contacts_shared_at: string | null;
  send_error: string | null;
  contact_share_error: string | null;
  consent_retry_count: number;
  contact_retry_count: number;
  last_retry_at: string | null;
  expires_at: string;
  created_at: string;
};

type Person = {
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

function statusClass(status: string) {
  switch (status) {
    case "mutual_yes":
      return "bg-emerald-100 text-emerald-800";
    case "pending":
      return "bg-blue-100 text-blue-800";
    case "declined":
      return "bg-red-100 text-red-800";
    case "send_failed":
      return "bg-amber-100 text-amber-800";
    default:
      return "bg-slate-200 text-slate-700";
  }
}

export default async function IntroductionsPage({
  searchParams,
}: PageProps) {
  const { message, error: pageError } = await searchParams;

  const [introductionsResult, peopleResult] =
    await Promise.all([
      supabaseAdmin
        .from("match_introductions")
        .select(
          `
            id,
            person_a_id,
            person_b_id,
            match_score,
            status,
            source,
            person_a_response,
            person_b_response,
            person_a_message_id,
            person_b_message_id,
            person_a_contact_message_id,
            person_b_contact_message_id,
            contacts_shared_at,
            send_error,
            contact_share_error,
            consent_retry_count,
            contact_retry_count,
            last_retry_at,
            expires_at,
            created_at
          `,
        )
        .order("created_at", { ascending: false })
        .limit(100),

      supabaseAdmin
        .from("persons")
        .select("id, profile_code, full_name"),
    ]);

  if (introductionsResult.error) {
    throw new Error(introductionsResult.error.message);
  }

  if (peopleResult.error) {
    throw new Error(peopleResult.error.message);
  }

  const introductions =
    (introductionsResult.data ?? []) as Introduction[];

  const people = (peopleResult.data ?? []) as Person[];

  const peopleById = new Map(
    people.map((person) => [person.id, person]),
  );

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Match introductions
            </h1>

            <p className="mt-2 text-slate-600">
              Consent responses, bounded retries, and contact-sharing
              status.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/backoffice/matches"
              className="rounded-lg bg-slate-900 px-4 py-2 text-white"
            >
              Back to matches
            </Link>

            <Link
              href="/backoffice/messages"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
            >
              Message history
            </Link>

            <Link
              href="/backoffice"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
            >
              Admin dashboard
            </Link>
          </div>
        </div>

        {message && (
          <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            {message}
          </div>
        )}

        {pageError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {pageError}
          </div>
        )}

        {introductions.length === 0 ? (
          <div className="rounded-xl border bg-white p-8">
            No mutual introductions have been created.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="min-w-full divide-y text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-4 py-3 text-left">
                    Created
                  </th>
                  <th className="px-4 py-3 text-left">
                    Source
                  </th>
                  <th className="px-4 py-3 text-left">
                    Person A
                  </th>
                  <th className="px-4 py-3 text-left">
                    Person B
                  </th>
                  <th className="px-4 py-3 text-left">
                    Score
                  </th>
                  <th className="px-4 py-3 text-left">
                    Responses
                  </th>
                  <th className="px-4 py-3 text-left">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left">
                    Details
                  </th>
                  <th className="px-4 py-3 text-left">
                    Recovery
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {introductions.map((introduction) => {
                  const personA = peopleById.get(
                    introduction.person_a_id,
                  );

                  const personB = peopleById.get(
                    introduction.person_b_id,
                  );

                  const error =
                    introduction.send_error ??
                    introduction.contact_share_error;

                  const canRetryConsent =
                    introduction.status === "send_failed" &&
                    introduction.consent_retry_count <
                      MAX_RETRIES;

                  const canRetryContact =
                    introduction.status === "mutual_yes" &&
                    introduction.person_a_response === "yes" &&
                    introduction.person_b_response === "yes" &&
                    !introduction.contacts_shared_at &&
                    introduction.contact_retry_count <
                      MAX_RETRIES;

                  const showRetryInfo =
                    introduction.status === "send_failed" ||
                    (introduction.status === "mutual_yes" &&
                      !introduction.contacts_shared_at);

                  return (
                    <tr key={introduction.id} className="align-top">
                      <td className="whitespace-nowrap px-4 py-4">
                        {formatDate(introduction.created_at)}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            introduction.source === "weekly"
                              ? "bg-violet-100 text-violet-800"
                              : introduction.source === "on_demand"
                                ? "bg-sky-100 text-sky-800"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {introduction.source ?? "manual"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-medium">
                          {personA?.full_name ?? "Deleted"}
                        </div>
                        <div className="text-slate-500">
                          {personA?.profile_code ?? "—"}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <div className="font-medium">
                          {personB?.full_name ?? "Deleted"}
                        </div>
                        <div className="text-slate-500">
                          {personB?.profile_code ?? "—"}
                        </div>
                      </td>

                      <td className="px-4 py-4 font-semibold">
                        {introduction.match_score}%
                      </td>

                      <td className="px-4 py-4">
                        <div>
                          A: {introduction.person_a_response}
                        </div>
                        <div>
                          B: {introduction.person_b_response}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(
                            introduction.status,
                          )}`}
                        >
                          {introduction.status}
                        </span>
                      </td>

                      <td className="max-w-sm px-4 py-4">
                        {error ? (
                          <span className="text-red-700">
                            {error}
                          </span>
                        ) : introduction.contacts_shared_at ? (
                          <span className="text-green-700">
                            Contacts shared{" "}
                            {formatDate(
                              introduction.contacts_shared_at,
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-500">
                            Expires{" "}
                            {formatDate(introduction.expires_at)}
                          </span>
                        )}

                        {introduction.last_retry_at && (
                          <div className="mt-1 text-xs text-slate-500">
                            Last retry{" "}
                            {formatDate(
                              introduction.last_retry_at,
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {canRetryConsent && (
                          <form
                            action={retryConsent.bind(
                              null,
                              introduction.id,
                            )}
                          >
                            <button
                              type="submit"
                              className="whitespace-nowrap rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                            >
                              Retry consent (
                              {introduction.consent_retry_count}/
                              {MAX_RETRIES})
                            </button>

                            <p className="mt-1 max-w-xs text-xs text-slate-500">
                              Sends only the consent message that has no
                              Meta message ID yet.
                            </p>
                          </form>
                        )}

                        {canRetryContact && (
                          <form
                            action={retryContactShare.bind(
                              null,
                              introduction.id,
                            )}
                          >
                            <button
                              type="submit"
                              className="whitespace-nowrap rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
                            >
                              Retry contact share (
                              {introduction.contact_retry_count}/
                              {MAX_RETRIES})
                            </button>

                            <p className="mt-1 max-w-xs text-xs text-slate-500">
                              Sends only the missing contact message after
                              mutual Yes.
                            </p>
                          </form>
                        )}

                        {showRetryInfo &&
                          !canRetryConsent &&
                          !canRetryContact && (
                            <span className="text-xs text-slate-500">
                              {introduction.status ===
                                "send_failed" &&
                              introduction.consent_retry_count >=
                                MAX_RETRIES
                                ? "Consent retry limit reached."
                                : introduction.contact_retry_count >=
                                    MAX_RETRIES
                                  ? "Contact retry limit reached."
                                  : "No automatic retry available."}
                            </span>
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
