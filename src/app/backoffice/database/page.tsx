import Link from "next/link";

import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function DatabaseOverviewPage() {
  const { data: health, error: healthError } = await supabaseAdmin
    .from("app_health")
    .select("status")
    .limit(1)
    .maybeSingle();

  const { data: profiles, error: profilesError } =
    await supabaseAdmin
      .from("persons")
      .select(
        "profile_code, full_name, gender, diet, education_level, city, country, active"
      )
      .order("profile_code");

  const {
    count: preferenceCount,
    error: preferenceError,
  } = await supabaseAdmin
    .from("partner_preferences")
    .select("*", {
      count: "exact",
      head: true,
    });

  const error =
    healthError || profilesError || preferenceError;

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <section className="mx-auto max-w-6xl">
        <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <Link
            href="/backoffice"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Backoffice
          </Link>

          <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Jain Match · Backoffice
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Database overview
          </h1>

          {error ? (
            <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-800">
              Database error: {error.message}
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <SummaryCard
                label="Database"
                value={health?.status ?? "Unknown"}
              />

              <SummaryCard
                label="Profiles"
                value={String(profiles?.length ?? 0)}
              />

              <SummaryCard
                label="Preferences"
                value={String(preferenceCount ?? 0)}
              />
            </div>
          )}
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              Sample profiles
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Only non-contact information is displayed.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <TableHeading>Code</TableHeading>
                  <TableHeading>Name</TableHeading>
                  <TableHeading>Gender</TableHeading>
                  <TableHeading>Diet</TableHeading>
                  <TableHeading>Education</TableHeading>
                  <TableHeading>Location</TableHeading>
                  <TableHeading>Status</TableHeading>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {profiles?.map((profile) => (
                  <tr key={profile.profile_code}>
                    <TableCell>{profile.profile_code}</TableCell>

                    <TableCell>{profile.full_name}</TableCell>

                    <TableCell>
                      {formatValue(profile.gender)}
                    </TableCell>

                    <TableCell>
                      {formatValue(profile.diet)}
                    </TableCell>

                    <TableCell>
                      {formatValue(profile.education_level)}
                    </TableCell>

                    <TableCell>
                      {profile.city}, {profile.country}
                    </TableCell>

                    <TableCell>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          profile.active
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {profile.active ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function TableHeading({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <th className="whitespace-nowrap px-6 py-3 font-semibold">
      {children}
    </th>
  );
}

function TableCell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <td className="whitespace-nowrap px-6 py-4 text-slate-700">
      {children}
    </td>
  );
}

function formatValue(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}