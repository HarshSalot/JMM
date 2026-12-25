import type { Metadata } from "next";
import { notFound } from "next/navigation";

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

  const personal = compact([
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

  const family = compact([
    row("Father's name", biodata?.father_name),
    row("Father's occupation", biodata?.father_job),
    row("Mother's name", biodata?.mother_name),
    row("Mother's occupation", biodata?.mother_job),
    row("Siblings", biodata?.siblings),
  ]);

  const education = compact([
    row(
      "Education level",
      formatValue(person.education_level)
    ),
    row("Education details", person.education_detail),
    row("Highest degree", biodata?.highest_degree),
    row("College / university", biodata?.college),
    row("Graduation year", biodata?.graduation_year),
  ]);

  const career = compact([
    row("Job title", person.job_title),
    row("Company", biodata?.company),
    row("Work location", biodata?.work_location),
    row("Yearly income", biodata?.yearly_income),
  ]);

  const hobbies = compact([
    row("Hobbies", biodata?.hobbies),
    row("Interests", biodata?.interests),
    row("Favourite food", biodata?.favourite_food),
  ]);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="bg-emerald-800 px-6 py-6 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-100">
              Jain Match · Biodata
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              {person.full_name}
            </h1>

            <p className="mt-1 text-sm text-emerald-100">
              Profile ID: {person.profile_code}
            </p>
          </div>

          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-start">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl}
                alt={`${person.full_name} profile photograph`}
                referrerPolicy="no-referrer"
                className="h-44 w-44 shrink-0 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <div
                aria-label="No profile photograph provided"
                className="flex h-44 w-44 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-4xl font-bold text-emerald-800"
              >
                {initials(person.full_name)}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <SummaryItem
                  label="Age"
                  value={`${age} years`}
                />
                <SummaryItem
                  label="Height"
                  value={`${person.height_cm} cm`}
                />
                <SummaryItem
                  label="Diet"
                  value={formatValue(person.diet)}
                />
                <SummaryItem
                  label="Location"
                  value={`${person.city}, ${person.country}`}
                />
                <SummaryItem
                  label="Education"
                  value={formatValue(
                    person.education_level
                  )}
                />
                <SummaryItem
                  label="Occupation"
                  value={person.job_title}
                />
              </div>

              <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                Contact details are protected. Phone numbers and
                email addresses are not shown on this page.
              </p>
            </div>
          </div>
        </section>

        <DetailSection
          title="Personal information"
          items={personal}
        />

        <DetailSection
          title="Birth details"
          items={birth}
        />

        <DetailSection title="Location" items={location} />

        <DetailSection
          title="Family details"
          items={family}
        />

        <DetailSection
          title="Education"
          items={education}
        />

        <DetailSection title="Career" items={career} />

        <DetailSection
          title="Hobbies & interests"
          items={hobbies}
        />

        <p className="px-2 text-center text-xs text-slate-500">
          This private link expires on{" "}
          {formatExpiry(expiresAt)}. Please do not forward it.
        </p>
      </div>
    </main>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 break-words text-sm font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function DetailSection({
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
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">
        {title}
      </h2>

      <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {item.label}
            </dt>
            <dd className="mt-0.5 whitespace-pre-line text-sm font-medium text-slate-900">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
