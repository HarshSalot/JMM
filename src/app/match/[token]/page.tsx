import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ShieldCheckIcon } from "@/components/site/icons";
import type { BiodataValues } from "@/lib/biodata";
import { calculateAge, formatValue } from "@/lib/matching";
import {
  resolvePublicBiodataByToken,
  type PublicBiodataPerson,
} from "@/lib/public-biodata";

import {
  PublicBiodataTabs,
  type BiodataDetail,
  type BiodataGroup,
  type BiodataTab,
} from "./public-biodata-tabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Private match biodata",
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

function row(
  label: string,
  value: string | number | null | undefined
): BiodataDetail | null {
  const text =
    value === null || value === undefined
      ? ""
      : String(value).trim();

  return text ? { label, value: text } : null;
}

function compact(items: Array<BiodataDetail | null>): BiodataDetail[] {
  return items.filter((item): item is BiodataDetail => item !== null);
}

function group(
  items: BiodataDetail[],
  title?: string
): BiodataGroup[] {
  return items.length > 0 ? [{ title, items }] : [];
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

  const family = compact([
    row("Father's name", biodata?.father_name),
    row("Father's occupation", biodata?.father_job),
    row("Mother's name", biodata?.mother_name),
    row("Mother's occupation", biodata?.mother_job),
    row("Siblings", biodata?.siblings),
  ]);

  const hobbies = compact([
    row("Hobbies", biodata?.hobbies),
    row("Interests", biodata?.interests),
    row("Favourite food", biodata?.favourite_food),
  ]);

  const allTabs: BiodataTab[] = [
    {
      id: "personal",
      label: "Personal details",
      groups: [
        ...group(basic, "Basic details"),
        ...group(birth, "Birth details"),
        ...group(location, "Location"),
      ],
    },
    {
      id: "education",
      label: "Education",
      groups: group(education),
    },
    {
      id: "career",
      label: "Career",
      groups: group(career),
    },
    {
      id: "family",
      label: "Family details",
      groups: group(family),
    },
    {
      id: "hobbies",
      label: "Hobbies & Interests",
      groups: group(hobbies),
    },
  ];

  const tabs = allTabs.filter((tab) =>
    tab.groups.some((tabGroup) => tabGroup.items.length > 0)
  );

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6 sm:py-7">
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-900 px-4 py-4 text-white sm:px-6 sm:py-5">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-emerald-100">
              Jain Match · Biodata
            </p>

            <div className="mt-3 flex items-center gap-3 sm:gap-4">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoUrl}
                  alt={`${person.full_name} profile photograph`}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-xl border border-white/25 object-cover shadow-sm sm:h-20 sm:w-20"
                />
              ) : (
                <div
                  aria-label="No profile photograph provided"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl font-semibold text-white ring-1 ring-white/25 sm:h-20 sm:w-20 sm:text-2xl"
                >
                  {initials(person.full_name)}
                </div>
              )}

              <div className="min-w-0">
                <h1 className="text-xl font-semibold leading-tight tracking-tight break-words sm:text-2xl">
                  {person.full_name}
                </h1>

                <span className="mt-1.5 inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide text-emerald-50 ring-1 ring-white/20">
                  Profile ID: {person.profile_code}
                </span>
              </div>
            </div>
          </div>

          <p className="flex items-start gap-1.5 px-4 py-2.5 text-[0.7rem] leading-4 text-emerald-950 sm:px-6">
            <ShieldCheckIcon className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-700" />

            <span>
              <span className="font-semibold">
                Contact details are protected.
              </span>{" "}
              Phone and email are not shown. This private biodata is
              shared only through Jain Match.
            </span>
          </p>
        </section>

        {tabs.length > 0 && (
          <div className="mt-3">
            <PublicBiodataTabs tabs={tabs} />
          </div>
        )}

        <p className="mt-3 px-2 text-center text-[0.7rem] leading-4 text-slate-500">
          This private link expires on {formatExpiry(expiresAt)}.
          Please do not forward it.
        </p>
      </div>
    </main>
  );
}
