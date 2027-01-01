import Link from "next/link";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  Alert,
  Card,
  EmptyState,
  StatCard,
  StatusBadge,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
} from "@/components/backoffice/ui";
import { calculateAge } from "@/lib/matching";
import { supabaseAdmin } from "@/lib/supabase-admin";

import { setProfileActive } from "./actions";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    q?: string;
    city?: string;
    country?: string;
    gender?: string;
    education?: string;
    status?: string;
    message?: string;
    error?: string;
  }>;
};

type ProfileRow = {
  id: string;
  profile_code: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  diet: string;
  education_level: string;
  job_title: string;
  city: string;
  country: string;
  active: boolean;
};

export default async function ProfilesPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const q = (params.q ?? "").trim();
  const city = (params.city ?? "").trim();
  const country = (params.country ?? "").trim();
  const gender = (params.gender ?? "").trim();
  const education = (params.education ?? "").trim();
  const status = (params.status ?? "").trim();

  const [
    profilesResult,
    healthResult,
    preferenceCountResult,
  ] = await Promise.all([
    supabaseAdmin
      .from("persons")
      .select(
        "id, profile_code, full_name, gender, date_of_birth, diet, education_level, job_title, city, country, active"
      )
      .order("profile_code"),

    supabaseAdmin
      .from("app_health")
      .select("status")
      .limit(1)
      .maybeSingle(),

    supabaseAdmin
      .from("partner_preferences")
      .select("person_id", {
        count: "exact",
        head: true,
      }),
  ]);

  const databaseError =
    profilesResult.error ??
    healthResult.error ??
    preferenceCountResult.error;

  const profiles = (profilesResult.data ?? []) as ProfileRow[];

  const activeCount = profiles.filter(
    (profile) => profile.active
  ).length;
  const inactiveCount = profiles.length - activeCount;

  const qLower = q.toLocaleLowerCase();

  const filteredProfiles = profiles.filter((profile) => {
    const matchesQuery =
      !qLower ||
      profile.full_name
        .toLocaleLowerCase()
        .includes(qLower) ||
      profile.profile_code
        .toLocaleLowerCase()
        .includes(qLower);

    const matchesCity = !city || profile.city === city;
    const matchesCountry =
      !country || profile.country === country;
    const matchesGender = !gender || profile.gender === gender;
    const matchesEducation =
      !education || profile.education_level === education;
    const matchesStatus =
      !status ||
      (status === "active"
        ? profile.active
        : profile.active === false);

    return (
      matchesQuery &&
      matchesCity &&
      matchesCountry &&
      matchesGender &&
      matchesEducation &&
      matchesStatus
    );
  });

  const cityOptions = uniqueSorted(
    profiles.map((profile) => profile.city)
  );

  const countryOptions = uniqueSorted(
    profiles.map((profile) => profile.country)
  );

  const educationOptions = uniqueSorted(
    profiles.map((profile) => profile.education_level)
  );

  const filterValues: Record<string, string> = {
    q,
    city,
    country,
    gender,
    education,
    status,
  };

  const currentListHref = buildProfilesHref(filterValues);

  const hasFilters = Boolean(
    q || city || country || gender || education || status
  );

  return (
    <BackofficeShell
      title="Manage Profiles"
      description="Add, review, edit and activate or deactivate matchmaking profiles."
      actions={
        <>
          <Link
            href="/backoffice/matches"
            className={secondaryButtonClass}
          >
            Find Matches
          </Link>

          <Link
            href="/backoffice/profiles/new"
            className={primaryButtonClass}
          >
            Add profile
          </Link>
        </>
      }
    >
      {params.message && (
        <Alert tone="success">{params.message}</Alert>
      )}

      {params.error && (
        <Alert tone="error">{params.error}</Alert>
      )}

      {databaseError && (
        <Alert tone="error">
          Database error: {databaseError.message}
        </Alert>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          label="Database status"
          value={healthResult.data?.status ?? "Unknown"}
        />
        <StatCard label="Total profiles" value={profiles.length} />
        <StatCard label="Active" value={activeCount} />
        <StatCard label="Inactive" value={inactiveCount} />
        <StatCard
          label="Preferences"
          value={preferenceCountResult.count ?? 0}
        />
      </section>

      <Card>
        <form method="get" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block min-w-0 flex-1">
              <span className="text-sm font-medium text-slate-700">
                Search
              </span>

              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Name or profile code"
                className={`mt-1.5 ${inputClass}`}
              />
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className={`${primaryButtonClass} shrink-0`}
              >
                Apply filters
              </button>

              {hasFilters && (
                <Link
                  href="/backoffice/profiles"
                  className={`${secondaryButtonClass} shrink-0`}
                >
                  Clear
                </Link>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <FilterSelect
              label="City"
              name="city"
              value={city}
              options={cityOptions}
              allLabel="All cities"
            />

            <FilterSelect
              label="Country"
              name="country"
              value={country}
              options={countryOptions}
              allLabel="All countries"
            />

            <FilterSelect
              label="Gender"
              name="gender"
              value={gender}
              options={["female", "male"]}
              labels={{ female: "Female", male: "Male" }}
              allLabel="All genders"
            />

            <FilterSelect
              label="Education"
              name="education"
              value={education}
              options={educationOptions}
              labels={Object.fromEntries(
                educationOptions.map((option) => [
                  option,
                  formatValue(option),
                ])
              )}
              allLabel="All education levels"
            />

            <FilterSelect
              label="Status"
              name="status"
              value={status}
              options={["active", "inactive"]}
              labels={{
                active: "Active",
                inactive: "Inactive",
              }}
              allLabel="All statuses"
            />
          </div>
        </form>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Showing{" "}
          <span className="font-semibold text-slate-900">
            {filteredProfiles.length}
          </span>{" "}
          of {profiles.length}{" "}
          {profiles.length === 1 ? "profile" : "profiles"}
        </p>
      </div>

      {filteredProfiles.length === 0 ? (
        <EmptyState
          title="No profiles found"
          description={
            hasFilters
              ? "No profiles match the current search and filters."
              : "Add the first profile to get started."
          }
        >
          {hasFilters && (
            <Link
              href="/backoffice/profiles"
              className={secondaryButtonClass}
            >
              Clear filters
            </Link>
          )}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[68rem] text-left text-sm">
              <thead className="bg-slate-50">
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
                  <Heading>Actions</Heading>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProfiles.map((profile) => (
                  <tr
                    key={profile.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <Cell>
                      <span className="font-semibold text-slate-900">
                        {profile.profile_code}
                      </span>
                    </Cell>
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
                      <StatusBadge
                        tone={profile.active ? "emerald" : "slate"}
                      >
                        {profile.active ? "Active" : "Inactive"}
                      </StatusBadge>
                    </Cell>
                    <Cell>
                      <div className="flex items-center gap-3">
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

                        <form
                          action={setProfileActive}
                          className="inline-flex"
                        >
                          <input
                            type="hidden"
                            name="id"
                            value={profile.id}
                          />

                          <input
                            type="hidden"
                            name="active"
                            value={
                              profile.active ? "false" : "true"
                            }
                          />

                          <input
                            type="hidden"
                            name="returnTo"
                            value={currentListHref}
                          />

                          <button
                            type="submit"
                            className={
                              profile.active
                                ? "rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
                                : "rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                            }
                          >
                            {profile.active
                              ? "Deactivate"
                              : "Activate"}
                          </button>
                        </form>
                      </div>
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

function FilterSelect({
  label,
  name,
  value,
  options,
  labels,
  allLabel,
}: {
  label: string;
  name: string;
  value: string;
  options: string[];
  labels?: Record<string, string>;
  allLabel: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>

      <select
        name={name}
        defaultValue={value}
        className={`mt-1.5 ${selectClass}`}
      >
        <option value="">{allLabel}</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {labels?.[option] ?? option}
          </option>
        ))}
      </select>
    </label>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <th className="whitespace-nowrap px-5 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-slate-500">
      {children}
    </th>
  );
}

function Cell({ children }: { children: React.ReactNode }) {
  return (
    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
      {children}
    </td>
  );
}

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((first, second) =>
    first.localeCompare(second)
  );
}

function formatValue(value: string): string {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

function buildProfilesHref(
  values: Record<string, string>
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(values)) {
    if (value) {
      params.set(key, value);
    }
  }

  const query = params.toString();

  return `/backoffice/profiles${query ? `?${query}` : ""}`;
}
