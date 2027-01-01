"use server";

import { redirect } from "next/navigation";
import { deliverIntroductionConsent } from "@/lib/introduction-delivery";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Person = {
  id: string;
  profile_code: string;
  full_name: string;
  date_of_birth: string;
  education_detail: string;
  job_title: string;
  city: string;
  country: string;
  diet: string;
  whatsapp_number: string;
  active: boolean;
};

export async function createMutualIntroduction(
  personAId: string,
  personBId: string,
  matchScore: number,
  formData: FormData,
) {
  void formData;

  const returnUrl =
    `/backoffice/matches?personId=${encodeURIComponent(personAId)}`;

  if (personAId === personBId) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "A person cannot be matched with themselves.",
      )}`,
    );
  }

  const normalizedScore = Number(matchScore);

  if (
    !Number.isInteger(normalizedScore) ||
    normalizedScore < 0 ||
    normalizedScore > 100
  ) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "The match score is invalid.",
      )}`,
    );
  }

  const { data, error } = await supabaseAdmin
    .from("persons")
    .select(
      `
        id,
        profile_code,
        full_name,
        date_of_birth,
        education_detail,
        job_title,
        city,
        country,
        diet,
        whatsapp_number,
        active
      `,
    )
    .in("id", [personAId, personBId]);

  if (error) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        error.message,
      )}`,
    );
  }

  const people = (data ?? []) as Person[];
  const personA = people.find((person) => person.id === personAId);
  const personB = people.find((person) => person.id === personBId);

  if (!personA || !personB) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "One of the selected profiles could not be found.",
      )}`,
    );
  }

  if (!personA.active || !personB.active) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "Both profiles must be active.",
      )}`,
    );
  }

  const { data: introduction, error: introductionError } =
    await supabaseAdmin
      .from("match_introductions")
      .insert({
        person_a_id: personA.id,
        person_b_id: personB.id,
        match_score: normalizedScore,
        status: "sending",
        source: "manual",
      })
      .select("id")
      .single();

  if (introductionError || !introduction) {
    const duplicate =
      introductionError?.code === "23505";

    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        duplicate
          ? "An active introduction already exists for these two people."
          : introductionError?.message ??
              "Could not create the introduction.",
      )}`,
    );
  }

  const delivery = await deliverIntroductionConsent(
    introduction.id,
    personA,
    personB,
    normalizedScore,
  );

  if (delivery.persistenceError) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "The messages may have been sent, but the introduction record could not be updated. Do not resend.",
      )}`,
    );
  }

  if (!delivery.bothSent) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        `Introduction created, but one or both messages failed: ${
          delivery.combinedError || "Unknown WhatsApp error"
        }`,
      )}`,
    );
  }

  redirect(
    `${returnUrl}&message=${encodeURIComponent(
      "Consent requests were sent to both people.",
    )}`,
  );
}
