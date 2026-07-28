import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data, error } = await supabase
    .from("app_health")
    .select("status")
    .limit(1)
    .maybeSingle();

  const connected = !error && data?.status === "Ready";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <section className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-lg">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-emerald-700">
          Jain Match Demo
        </p>

        <h1 className="text-3xl font-bold text-slate-900">
          Project setup
        </h1>

        <div
          className={`mt-6 rounded-lg p-4 ${
            connected
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {connected
            ? `Database connected: ${data.status}`
            : `Database connection failed: ${
                error?.message ?? "No health record found"
              }`}
        </div>

        <p className="mt-6 text-slate-600">
          The application foundation is ready. Profiles and preferences will
          be added next.
        </p>
      </section>
    </main>
  );
}