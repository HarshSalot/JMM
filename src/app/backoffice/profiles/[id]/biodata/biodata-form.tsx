import Link from "next/link";
import type { ReactNode } from "react";

import {
  BIRTH_PLACE_SUGGESTIONS,
  BLOOD_GROUP_OPTIONS,
  GRADUATION_YEAR_OPTIONS,
  HIGHEST_DEGREE_OPTIONS,
  HOBBY_SUGGESTIONS,
  INTEREST_SUGGESTIONS,
  JAIN_CASTE_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  type BiodataValues,
} from "@/lib/biodata";

import { SuggestionTextarea } from "./suggestion-textarea";

type BiodataFormProps = {
  action: (formData: FormData) => Promise<void>;
  personId: string;
  birthDate: string;
  biodata: BiodataValues | null;
  photoUrl: string | null;
};

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

function withCurrentOption(
  options: readonly string[],
  current: string | null | undefined
) {
  const list = [...options];
  const value = current?.trim();

  if (value && !list.includes(value)) {
    list.push(value);
  }

  return list;
}

function toTimeInputValue(value: string | null | undefined) {
  const match = value?.trim().match(/^(\d{2}):(\d{2})/);
  return match ? `${match[1]}:${match[2]}` : "";
}

export function BiodataForm({
  action,
  personId,
  birthDate,
  biodata,
  photoUrl,
}: BiodataFormProps) {
  const graduationYears = [...GRADUATION_YEAR_OPTIONS];
  const currentGraduationYear = biodata?.graduation_year ?? null;

  if (
    currentGraduationYear &&
    !graduationYears.includes(currentGraduationYear)
  ) {
    graduationYears.unshift(currentGraduationYear);
  }

  const maritalOptions = withCurrentOption(
    MARITAL_STATUS_OPTIONS,
    biodata?.marital_status
  );

  const casteOptions = withCurrentOption(
    JAIN_CASTE_OPTIONS,
    biodata?.caste
  );

  const bloodGroupOptions = withCurrentOption(
    BLOOD_GROUP_OPTIONS,
    biodata?.blood_group
  );

  const degreeOptions = withCurrentOption(
    HIGHEST_DEGREE_OPTIONS,
    biodata?.highest_degree
  );

  return (
    <form
      action={action}
      encType="multipart/form-data"
      className="space-y-8"
    >
      <input type="hidden" name="person_id" value={personId} />

      <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        Fields marked <span className="font-semibold">*</span> are
        required. Complexion, yearly income, and favourite food are
        optional. Hobbies and interests can be picked from the
        suggestions or typed in your own words.
      </p>

      <FormSection
        title="Birth details"
        description="Use the date picker and time picker, and start typing the birth place to choose a suggested city or enter your own."
      >
        <Field label="Birth date" required>
          <input
            className={inputClass}
            type="date"
            name="date_of_birth"
            defaultValue={birthDate}
            required
          />
        </Field>

        <Field label="Birth time" required>
          <input
            className={inputClass}
            type="time"
            name="birth_time"
            defaultValue={toTimeInputValue(biodata?.birth_time)}
            required
          />
        </Field>

        <Field label="Birth place" fullWidth required>
          <input
            className={inputClass}
            name="birth_place"
            list="birth-place-options"
            defaultValue={biodata?.birth_place ?? ""}
            placeholder="Start typing a city, or choose from the list"
            autoComplete="off"
            required
          />

          <datalist id="birth-place-options">
            {BIRTH_PLACE_SUGGESTIONS.map((place) => (
              <option key={place} value={place} />
            ))}
          </datalist>

          <span className="mt-1 block text-xs text-slate-500">
            Suggested places include Mumbai, Jaipur, Indore, Toronto,
            New York, London, Dubai, and more. You can also enter any
            other place.
          </span>
        </Field>
      </FormSection>

      <FormSection
        title="Profile photograph"
        description="Required. Stored in the private profile-photos bucket. Only signed-in administrators and the secure biodata page can view it."
      >
        <div className="md:col-span-2">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            {photoUrl ? (
              <div className="shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt="Current profile photograph"
                  className="h-36 w-36 rounded-xl border border-slate-200 object-cover"
                />
              </div>
            ) : (
              <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500">
                No photo uploaded
              </div>
            )}

            <div className="flex-1 space-y-3">
              <Field
                label="Upload or replace photo"
                required
              >
                <input
                  className={inputClass}
                  type="file"
                  name="profile_photo"
                  accept="image/jpeg,image/png,image/webp"
                  required={!photoUrl}
                />
              </Field>

              <p className="text-xs text-slate-500">
                JPEG, PNG, or WebP. Maximum 5 MB. Uploading a new photo
                replaces the current one after saving.
              </p>

              {photoUrl && (
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    name="remove_photo"
                    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
                  />
                  Remove current photo
                </label>
              )}
            </div>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Personal information"
        description="Choose the option that applies. Complexion is optional; the other fields in this section are required."
      >
        <Field label="Marital status" required>
          <select
            className={inputClass}
            name="marital_status"
            defaultValue={biodata?.marital_status ?? ""}
            required
          >
            <option value="" disabled>
              Select marital status
            </option>

            {maritalOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Caste" required>
          <select
            className={inputClass}
            name="caste"
            defaultValue={biodata?.caste ?? ""}
            required
          >
            <option value="" disabled>
              Select Jain sect / community
            </option>

            {casteOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Blood group" required>
          <select
            className={inputClass}
            name="blood_group"
            defaultValue={biodata?.blood_group ?? ""}
            required
          >
            <option value="" disabled>
              Select blood group
            </option>

            {bloodGroupOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Complexion">
          <input
            className={inputClass}
            name="complexion"
            defaultValue={biodata?.complexion ?? ""}
            placeholder="Optional, e.g. Fair"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Family details"
        description="Parents and siblings information. Enter 'None' where a detail does not apply."
      >
        <Field label="Father's name" required>
          <input
            className={inputClass}
            name="father_name"
            defaultValue={biodata?.father_name ?? ""}
            required
          />
        </Field>

        <Field label="Father's occupation" required>
          <input
            className={inputClass}
            name="father_job"
            defaultValue={biodata?.father_job ?? ""}
            required
          />
        </Field>

        <Field label="Mother's name" required>
          <input
            className={inputClass}
            name="mother_name"
            defaultValue={biodata?.mother_name ?? ""}
            required
          />
        </Field>

        <Field label="Mother's occupation" required>
          <input
            className={inputClass}
            name="mother_job"
            defaultValue={biodata?.mother_job ?? ""}
            required
          />
        </Field>

        <Field label="Siblings" fullWidth required>
          <textarea
            className={inputClass}
            name="siblings"
            rows={3}
            defaultValue={biodata?.siblings ?? ""}
            placeholder="For example: One elder brother, one younger sister. Enter 'None' if no siblings."
            required
          />
        </Field>
      </FormSection>

      <FormSection
        title="Education"
        description="Highest qualification and college details. All fields in this section are required."
      >
        <Field label="Highest degree" required>
          <select
            className={inputClass}
            name="highest_degree"
            defaultValue={biodata?.highest_degree ?? ""}
            required
          >
            <option value="" disabled>
              Select highest degree
            </option>

            {degreeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <Field label="College or university" required>
          <input
            className={inputClass}
            name="college"
            defaultValue={biodata?.college ?? ""}
            required
          />
        </Field>

        <Field label="Graduation year" required>
          <select
            className={inputClass}
            name="graduation_year"
            defaultValue={
              currentGraduationYear
                ? String(currentGraduationYear)
                : ""
            }
            required
          >
            <option value="" disabled>
              Select graduation year
            </option>

            {graduationYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </Field>
      </FormSection>

      <FormSection
        title="Career"
        description="Company or institution and work location are required. Enter 'Student' or 'Not working' if applicable. Yearly income is optional."
      >
        <Field label="Company or institution" required>
          <input
            className={inputClass}
            name="company"
            defaultValue={biodata?.company ?? ""}
            placeholder="Company, or Student / Not working"
            required
          />
        </Field>

        <Field label="Work location" required>
          <input
            className={inputClass}
            name="work_location"
            defaultValue={biodata?.work_location ?? ""}
            placeholder="City, or Not working"
            required
          />
        </Field>

        <Field label="Yearly income">
          <input
            className={inputClass}
            name="yearly_income"
            defaultValue={biodata?.yearly_income ?? ""}
            placeholder="Optional range or amount"
          />
        </Field>
      </FormSection>

      <FormSection
        title="Hobbies and interests"
        description="Pick from the suggestions or type your own; separate multiple entries with commas."
      >
        <div className="md:col-span-2">
          <label
            htmlFor="biodata-hobbies"
            className="text-sm font-medium text-slate-700"
          >
            Hobbies
            <span className="ml-0.5 text-red-600">*</span>
          </label>

          <SuggestionTextarea
            id="biodata-hobbies"
            name="hobbies"
            defaultValue={biodata?.hobbies ?? ""}
            suggestions={HOBBY_SUGGESTIONS}
            placeholder="For example: Reading, cooking, trekking"
            required
            className={inputClass}
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="biodata-interests"
            className="text-sm font-medium text-slate-700"
          >
            Interests
            <span className="ml-0.5 text-red-600">*</span>
          </label>

          <SuggestionTextarea
            id="biodata-interests"
            name="interests"
            defaultValue={biodata?.interests ?? ""}
            suggestions={INTEREST_SUGGESTIONS}
            placeholder="For example: Spirituality, technology, travel"
            required
            className={inputClass}
          />
        </div>

        <Field label="Favourite food">
          <input
            className={inputClass}
            name="favourite_food"
            defaultValue={biodata?.favourite_food ?? ""}
            placeholder="Optional"
          />
        </Field>
      </FormSection>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800"
        >
          Save biodata
        </button>

        <Link
          href="/backoffice/profiles"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>

        <p className="text-xs text-slate-500">
          Fields marked * are required. Optional fields left blank are
          hidden on the biodata page.
        </p>
      </div>
    </form>
  );
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>

      <p className="mt-1 text-sm text-slate-600">{description}</p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  fullWidth = false,
  required = false,
  children,
}: {
  label: string;
  fullWidth?: boolean;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={`block ${fullWidth ? "md:col-span-2" : ""}`}
    >
      <span className="text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-0.5 text-red-600">*</span>
        )}
      </span>
      {children}
    </label>
  );
}
