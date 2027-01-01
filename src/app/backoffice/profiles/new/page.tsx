import Link from "next/link";

import { createProfile } from "../actions";
import { ProfileForm } from "../profile-form";

type PageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NewProfilePage({
  searchParams,
}: PageProps) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <section className="mx-auto max-w-5xl">
        <Link
          href="/backoffice/profiles"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          ← Profile management
        </Link>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Add profile
        </h1>

        <p className="mt-1 text-slate-600">
          Enter the person’s information and partner preferences.
        </p>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {error}
          </div>
        )}

        <div className="mt-6">
          <ProfileForm
            action={createProfile}
            submitLabel="Create profile"
          />
        </div>
      </section>
    </main>
  );
}