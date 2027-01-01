import Link from "next/link";
import type { ReactNode } from "react";

export type ProfileValues = {
  id?: string;
  profile_code: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  height_cm: number;
  diet: string;
  education_level: string;
  education_detail: string;
  job_title: string;
  city: string;
  state_province: string | null;
  country: string;
  whatsapp_number: string;
  willing_to_relocate: boolean;
  active: boolean;
};

export type PreferenceValues = {
  preferred_gender: string;
  min_age: number;
  max_age: number;
  min_height_cm: number;
  max_height_cm: number;
  accepted_diets: string[];
  minimum_education_rank: number;
  accepted_countries: string[];
  accepted_cities: string[];
};

type ProfileFormProps = {
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  profile?: ProfileValues;
  preferences?: PreferenceValues | null;
};

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export function ProfileForm({
  action,
  submitLabel,
  profile,
  preferences,
}: ProfileFormProps) {
  const acceptedDiets =
    preferences?.accepted_diets ?? ["jain"];

  return (
    <form action={action} className="space-y-8">
      {profile?.id && (
        <input type="hidden" name="id" value={profile.id} />
      )}

      <FormSection
        title="Personal details"
        description="Basic information about this profile."
      >
        <Field label="Profile code">
          <input
            className={inputClass}
            name="profile_code"
            defaultValue={profile?.profile_code ?? ""}
            placeholder="P009"
            pattern="P[0-9]{3}"
            title="Use P followed by three digits, such as P009."
            required
          />
        </Field>

        <Field label="Full name">
          <input
            className={inputClass}
            name="full_name"
            defaultValue={profile?.full_name ?? ""}
            required
          />
        </Field>

        <Field label="Gender">
          <select
            className={inputClass}
            name="gender"
            defaultValue={profile?.gender ?? "female"}
            required
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </Field>

        <Field label="Date of birth">
          <input
            className={inputClass}
            type="date"
            name="date_of_birth"
            defaultValue={profile?.date_of_birth ?? ""}
            required
          />
        </Field>

        <Field label="Height in centimetres">
          <input
            className={inputClass}
            type="number"
            name="height_cm"
            min="120"
            max="220"
            defaultValue={profile?.height_cm ?? ""}
            required
          />
        </Field>

        <Field label="Diet">
          <select
            className={inputClass}
            name="diet"
            defaultValue={profile?.diet ?? "jain"}
            required
          >
            <option value="jain">Jain</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
          </select>
        </Field>

        <Field label="Education level">
          <select
            className={inputClass}
            name="education_level"
            defaultValue={
              profile?.education_level ?? "bachelors"
            }
            required
          >
            <option value="high_school">High school</option>
            <option value="diploma">Diploma</option>
            <option value="bachelors">Bachelor&apos;s</option>
            <option value="masters">Master&apos;s</option>
            <option value="doctorate">Doctorate</option>
            <option value="professional">
              Professional qualification
            </option>
          </select>
        </Field>

        <Field label="Education details">
          <input
            className={inputClass}
            name="education_detail"
            defaultValue={profile?.education_detail ?? ""}
            placeholder="Master of Computer Applications"
            required
          />
        </Field>

        <Field label="Job title">
          <input
            className={inputClass}
            name="job_title"
            defaultValue={profile?.job_title ?? ""}
            required
          />
        </Field>

        <Field label="City">
          <input
            className={inputClass}
            name="city"
            defaultValue={profile?.city ?? ""}
            required
          />
        </Field>

        <Field label="State or province">
          <input
            className={inputClass}
            name="state_province"
            defaultValue={profile?.state_province ?? ""}
          />
        </Field>

        <Field label="Country">
          <input
            className={inputClass}
            name="country"
            defaultValue={profile?.country ?? ""}
            required
          />
        </Field>

        <Field label="WhatsApp number">
          <input
            className={inputClass}
            type="tel"
            name="whatsapp_number"
            defaultValue={profile?.whatsapp_number ?? ""}
            placeholder="+10000000009"
            pattern="\+[1-9][0-9]{7,14}"
            title="Use international format beginning with +."
            required
          />
        </Field>

        <div className="flex flex-col gap-3 pt-2">
          <Checkbox
            name="willing_to_relocate"
            label="Willing to relocate"
            defaultChecked={
              profile?.willing_to_relocate ?? false
            }
          />

          <Checkbox
            name="active"
            label="Profile is active"
            defaultChecked={profile?.active ?? true}
          />
        </div>
      </FormSection>

      <FormSection
        title="Partner preferences"
        description="Requirements used by the matching engine."
      >
        <Field label="Preferred gender">
          <select
            className={inputClass}
            name="preferred_gender"
            defaultValue={
              preferences?.preferred_gender ??
              oppositeGender(profile?.gender)
            }
            required
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </Field>

        <Field label="Minimum age">
          <input
            className={inputClass}
            type="number"
            name="min_age"
            min="18"
            max="80"
            defaultValue={preferences?.min_age ?? 25}
            required
          />
        </Field>

        <Field label="Maximum age">
          <input
            className={inputClass}
            type="number"
            name="max_age"
            min="18"
            max="80"
            defaultValue={preferences?.max_age ?? 35}
            required
          />
        </Field>

        <Field label="Minimum height in centimetres">
          <input
            className={inputClass}
            type="number"
            name="min_height_cm"
            min="120"
            max="220"
            defaultValue={
              preferences?.min_height_cm ?? 150
            }
            required
          />
        </Field>

        <Field label="Maximum height in centimetres">
          <input
            className={inputClass}
            type="number"
            name="max_height_cm"
            min="120"
            max="220"
            defaultValue={
              preferences?.max_height_cm ?? 190
            }
            required
          />
        </Field>

        <Field label="Minimum education">
          <select
            className={inputClass}
            name="minimum_education_rank"
            defaultValue={
              preferences?.minimum_education_rank ?? 3
            }
            required
          >
            <option value="1">High school</option>
            <option value="2">Diploma</option>
            <option value="3">Bachelor&apos;s</option>
            <option value="4">Master&apos;s</option>
            <option value="5">Doctorate</option>
            <option value="6">
              Professional qualification
            </option>
          </select>
        </Field>

        <Field label="Accepted countries">
          <input
            className={inputClass}
            name="accepted_countries"
            defaultValue={
              preferences?.accepted_countries?.join(", ") ??
              ""
            }
            placeholder="Canada, India"
          />
          <p className="mt-1 text-xs text-slate-500">
            Separate multiple countries with commas. Leave blank
            to accept any country.
          </p>
        </Field>

        <Field label="Accepted cities">
          <input
            className={inputClass}
            name="accepted_cities"
            defaultValue={
              preferences?.accepted_cities?.join(", ") ?? ""
            }
            placeholder="Toronto, Ahmedabad, Mumbai"
          />
          <p className="mt-1 text-xs text-slate-500">
            Separate multiple cities with commas. Leave blank to
            accept any city.
          </p>
        </Field>

        <div className="md:col-span-2">
          <p className="mb-3 text-sm font-medium text-slate-700">
            Accepted diets
          </p>

          <div className="flex flex-wrap gap-5">
            <Checkbox
              name="accepted_diets"
              value="jain"
              label="Jain"
              defaultChecked={acceptedDiets.includes("jain")}
            />

            <Checkbox
              name="accepted_diets"
              value="vegetarian"
              label="Vegetarian"
              defaultChecked={acceptedDiets.includes(
                "vegetarian"
              )}
            />

            <Checkbox
              name="accepted_diets"
              value="vegan"
              label="Vegan"
              defaultChecked={acceptedDiets.includes("vegan")}
            />
          </div>
        </div>
      </FormSection>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800"
        >
          {submitLabel}
        </button>

        <Link
          href="/backoffice/profiles"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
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
      <h2 className="text-xl font-semibold text-slate-900">
        {title}
      </h2>

      <p className="mt-1 text-sm text-slate-600">
        {description}
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function Checkbox({
  name,
  value,
  label,
  defaultChecked,
}: {
  name: string;
  value?: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-700">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="h-4 w-4 rounded border-slate-300 text-emerald-700"
      />
      {label}
    </label>
  );
}

function oppositeGender(gender?: string): string {
  return gender === "male" ? "female" : "male";
}