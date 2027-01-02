"use client";

import { useFormStatus } from "react-dom";

import { setProfileActive } from "./actions";

function StatusControl({
  active,
  profileName,
}: {
  active: boolean;
  profileName: string;
}) {
  const { pending } = useFormStatus();

  return (
    <select
      name="active"
      defaultValue={active ? "true" : "false"}
      disabled={pending}
      aria-label={`Change status for ${profileName}`}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm outline-none transition hover:border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:cursor-wait disabled:opacity-60"
    >
      <option value="true">Active</option>
      <option value="false">Inactive</option>
    </select>
  );
}

export function ProfileStatusSelect({
  profileId,
  profileName,
  active,
  returnTo,
}: {
  profileId: string;
  profileName: string;
  active: boolean;
  returnTo: string;
}) {
  return (
    <form action={setProfileActive} className="inline-flex">
      <input type="hidden" name="id" value={profileId} />
      <input type="hidden" name="returnTo" value={returnTo} />

      <StatusControl
        active={active}
        profileName={profileName}
      />
    </form>
  );
}
