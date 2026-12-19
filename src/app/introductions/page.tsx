import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type Introduction = {
  id: string;
  person_a_id: string;
  person_b_id: string;
  match_score: number;
  status: string;
  person_a_response: string;
  person_b_response: string;
  contacts_shared_at: string | null;
  send_error: string | null;
  contact_share_error: string | null;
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

export default async function IntroductionsPage() {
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
            person_a_response,
            person_b_response,
            contacts_shared_at,
            send_error,
            contact_share_error,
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
              Consent responses and contact-sharing status.
            </p>
          </div>

          <Link
            href="/matches"
            className="rounded-lg bg-slate-900 px-4 py-2 text-white"
          >
            Back to matches
          </Link>
        </div>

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

                  return (
                    <tr key={introduction.id}>
                      <td className="whitespace-nowrap px-4 py-4">
                        {formatDate(introduction.created_at)}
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

                      <td className="px-4 py-4 font-medium">
                        {introduction.status}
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