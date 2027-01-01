import Link from "next/link";

import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    message?: string;
  }>;
};

export default async function ProfilesPage({
  searchParams,
}: PageProps) {
  const { message } = await searchParams;

  const { data: profiles, error } = await supabaseAdmin
    .from("persons")
    .select(
      "id, profile_code, full_name, gender, date_of_birth, diet, education_level, job_title, city, country, active"
    )
    .order("profile_code");

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <section className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/backoffice"
              className="text-sm font-medium text-emerald-700 hover:underline"
            >
              ← Backoffice
            </Link>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Profile management
            </h1>

            <p className="mt-1 text-slate-600">
              Add, review and edit matchmaking profiles.
            </p>
          </div>
        <div className="flex flex-wrap gap-3">
  <Link
    href="/backoffice/matches"
    className="rounded-lg border border-emerald-700 bg-white px-5 py-2.5 text-center font-semibold text-emerald-700 hover:bg-emerald-50"
  >
    Find matches
  </Link>

  <Link
    href="/backoffice/profiles/new"
    className="rounded-lg bg-emerald-700 px-5 py-2.5 text-center font-semibold text-white hover:bg-emerald-800"
  >
    Add profile
  </Link>
</div>
        </div>

        {message && (
          <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            Database error: {error.message}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <Heading>Code</Heading>
                  <Heading>Name</Heading>
                  <Heading>Gender</Heading>
                  <Heading>Age</Heading>
                  <Heading>Diet</Heading>
                  <Heading>Education</Heading>
                  <Heading>Occupation</Heading>
                  <Heading>Location</Heading>
                  <Heading>Status</Heading>
                  <Heading>Action</Heading>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {profiles?.map((profile) => (
                  <tr key={profile.id}>
                    <Cell>{profile.profile_code}</Cell>
                    <Cell>{profile.full_name}</Cell>
                    <Cell>{formatValue(profile.gender)}</Cell>
                    <Cell>
                      {calculateAge(profile.date_of_birth)}
                    </Cell>
                    <Cell>{formatValue(profile.diet)}</Cell>
                    <Cell>
                      {formatValue(profile.education_level)}
                    </Cell>
                    <Cell>{profile.job_title}</Cell>
                    <Cell>
                      {profile.city}, {profile.country}
                    </Cell>
                    <Cell>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          profile.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {profile.active ? "Active" : "Inactive"}
                      </span>
                    </Cell>
                    <Cell>
                      <div className="flex items-center gap-4">
                        <Link
                          href={`/backoffice/profiles/${profile.id}/edit`}
                          className="font-semibold text-emerald-700 hover:underline"
                        >
                          Edit
                        </Link>

                        <Link
                          href={`/backoffice/profiles/${profile.id}/biodata`}
                          className="font-semibold text-slate-700 hover:underline"
                        >
                          Biodata
                        </Link>
                      </div>
                    </Cell>
                  </tr>
                ))}

                {profiles?.length === 0 && (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-6 py-12 text-center text-slate-500"
                    >
                      No profiles found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

function Heading({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th className="whitespace-nowrap px-5 py-3 font-semibold">
      {children}
    </th>
  );
}

function Cell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <td className="whitespace-nowrap px-5 py-4 text-slate-700">
      {children}
    </td>
  );
}

function calculateAge(dateOfBirth: string): number {
  const today = new Date();
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);

  let age = today.getFullYear() - birthDate.getFullYear();

  const birthdayNotReached =
    today.getMonth() < birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() < birthDate.getDate());

  if (birthdayNotReached) {
    age -= 1;
  }

  return age;
}

function formatValue(value: string): string {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}