import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { ShieldCheckIcon } from "@/components/site/icons";
import type { BiodataValues } from "@/lib/biodata";
import { calculateAge, formatValue } from "@/lib/matching";
import {
  resolvePublicBiodataByToken,
  type PublicBiodataPerson,
} from "@/lib/public-biodata";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Private match biodata | Jain Match",
  description:
    "Private match biodata shared through WhatsApp.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  referrer: "no-referrer",
};

type PageProps = {
  params: Promise<{ token: string }>;
};

type DetailItem = {
  label: string;
  value: string;
};

function row(
  label: string,
  value: string | number | null | undefined
): DetailItem | null {
  const text =
    value === null || value === undefined
      ? ""
      : String(value).trim();

  return text ? { label, value: text } : null;
}

function compact(
  items: Array<DetailItem | null>
): DetailItem[] {
  return items.filter(
    (item): item is DetailItem => item !== null
  );
}

function initials(fullName: string) {
  return fullName
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatExpiry(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "long",
    timeZone: "America/Toronto",
  }).format(new Date(value));
}

function formatBirthDate(value: string | null | undefined) {
  const match = value?.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (!match) {
    return value?.trim() ?? "";
  }

  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );

  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

function formatBirthTime(value: string | null | undefined) {
  const match = value?.trim().match(/^(\d{2}):(\d{2})/);

  if (!match) {
    return value?.trim() ?? "";
  }

  const hour = Number(match[1]);
  const minute = match[2];
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;

  return `${displayHour}:${minute} ${period}`;
}

export default async function MatchBiodataPage({
  params,
}: PageProps) {
  const { token } = await params;

  const resolved =
    await resolvePublicBiodataByToken(token);

  if (!resolved) {
    notFound();
  }

  const { person, biodata, photoUrl, expiresAt } =
    resolved;

  return (
    <PublicBiodataView
      person={person}
      biodata={biodata}
      photoUrl={photoUrl}
      expiresAt={expiresAt}
    />
  );
}

function PublicBiodataView({
  person,
  biodata,
  photoUrl,
  expiresAt,
}: {
  person: PublicBiodataPerson;
  biodata: BiodataValues | null;
  photoUrl: string | null;
  expiresAt: string;
}) {
  const age = calculateAge(person.date_of_birth);

  const basic = compact([
    row("Age", `${age} years`),
    row("Height", `${person.height_cm} cm`),
    row("Gender", formatValue(person.gender)),
    row("Diet", formatValue(person.diet)),
    row("Marital status", biodata?.marital_status),
    row("Caste", biodata?.caste),
    row("Complexion", biodata?.complexion),
    row("Blood group", biodata?.blood_group),
  ]);

  const birth = compact([
    row("Birth date", formatBirthDate(person.date_of_birth)),
    row("Birth time", formatBirthTime(biodata?.birth_time)),
    row("Birth place", biodata?.birth_place),
  ]);

  const location = compact([
    row("City", person.city),
    row("State / province", person.state_province),
    row("Country", person.country),
    row(
      "Willing to relocate",
      person.willing_to_relocate ? "Yes" : "No"
    ),
  ]);

  const education = compact([
    row(
      "Highest degree",
      biodata?.highest_degree ??
        formatValue(person.education_level)
    ),
    row("Education details", person.education_detail),
    row("College / university", biodata?.college),
    row("Graduation year", biodata?.graduation_year),
  ]);

  const career = compact([
    row("Occupation", person.job_title),
    row("Company", biodata?.company),
    row("Work location", biodata?.work_location),
    row("Yearly income", biodata?.yearly_income),
  ]);

  const hobbies = compact([
    row("Hobbies", biodata?.hobbies),
    row("Interests", biodata?.interests),
    row("Favourite food", biodata?.favourite_food),
  ]);

  const family = compact([
    row("Father's name", biodata?.father_name),
    row("Father's occupation", biodata?.father_job),
    row("Mother's name", biodata?.mother_name),
    row("Mother's occupation", biodata?.mother_job),
    row("Siblings", biodata?.siblings),
  ]);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <section className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-900 px-6 py-8 text-white sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-100">
              Jain Match · Biodata
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              {person.full_name}
            </h1>

            <span className="mt-4 inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-50 ring-1 ring-white/20">
              Profile ID: {person.profile_code}
            </span>
          </div>

          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt={`${person.full_name} profile photograph`}
                referrerPolicy="no-referrer"
                className="h-40 w-40 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-sm sm:h-44 sm:w-44"
              />
            ) : (
              <div
                aria-label="No profile photograph provided"
                className="flex h-40 w-40 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-4xl font-semibold text-emerald-800 ring-1 ring-emerald-100 sm:h-44 sm:w-44"
              >
                {initials(person.full_name)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-4 text-sm leading-6 text-emerald-950">
                <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />

                <div>
                  <p className="font-semibold">
                    Contact details are protected
                  </p>

                  <p className="mt-0.5 text-emerald-900/80">
                    Phone numbers and email addresses are not
                    shown on this page. This private biodata is
                    shared only through Jain Match.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
          <SectionTitle>Personal information</SectionTitle>

          <div className="mt-6 space-y-6">
            <SubSection title="Basic details" items={basic} />
            <SubSection title="Birth details" items={birth} />
            <SubSection title="Location" items={location} />
            <SubSection title="Education" items={education} />
            <SubSection title="Career" items={career} />
            <SubSection
              title="Hobbies & interests"
              items={hobbies}
            />
          </div>
        </section>

        {family.length > 0 && (
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-8">
            <SectionTitle>Family details</SectionTitle>

            <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {family.map((item) => (
                <DetailRow key={item.label} item={item} />
              ))}
            </dl>
          </section>
        )}

        <p className="px-2 pb-2 text-center text-xs leading-5 text-slate-500">
          This private link expires on {formatExpiry(expiresAt)}.
          Please do not forward it.
        </p>
      </div>
    </main>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="h-6 w-1 rounded-full bg-emerald-600"
      />

      <h2 className="text-xl font-semibold tracking-tight text-slate-900">
        {children}
      </h2>
    </div>
  );
}

function SubSection({
  title,
  items,
}: {
  title: string;
  items: DetailItem[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="border-t border-slate-100 pt-6 first:border-t-0 first:pt-0">
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">
        {title}
      </h3>

      <dl className="mt-3.5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {items.map((item) => (
          <DetailRow key={item.label} item={item} />
        ))}
      </dl>
    </div>
  );
}

function DetailRow({ item }: { item: DetailItem }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
        {item.label}
      </dt>
      <dd className="mt-1 whitespace-pre-line text-sm font-medium text-slate-900">
        {item.value}
      </dd>
    </div>
  );
}
