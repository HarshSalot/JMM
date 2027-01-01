import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import { Alert } from "@/components/backoffice/ui";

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
    <BackofficeShell
      title="Add profile"
      description="Enter the person's information and partner preferences."
    >
      {error && <Alert tone="error">{error}</Alert>}

      <ProfileForm
        action={createProfile}
        submitLabel="Create profile"
      />
    </BackofficeShell>
  );
}
