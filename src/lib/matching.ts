export type MatchPerson = {
  id: string;
  profile_code: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  height_cm: number;
  diet: string;
  education_level: string;
  education_rank: number;
  education_detail: string;
  job_title: string;
  city: string;
  state_province: string | null;
  country: string;
  willing_to_relocate: boolean;
  active: boolean;
};

export type PartnerPreference = {
  person_id: string;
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

export type PersonWithPreference = MatchPerson & {
  preferences: PartnerPreference;
};

export type CriterionResult = {
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
};

export type DirectionalEvaluation = {
  passed: boolean;
  criteria: CriterionResult[];
};

export type MutualMatch = {
  candidate: PersonWithPreference;
  score: number;

  selectedAcceptsCandidate: DirectionalEvaluation;
  candidateAcceptsSelected: DirectionalEvaluation;
};

export type RankedCandidate = {
  candidate: PersonWithPreference;
  score: number;
  mutual: boolean;
  selectedAcceptsCandidate: DirectionalEvaluation;
  candidateAcceptsSelected: DirectionalEvaluation;
  /** Criteria shown in the Find Matches comparison (Gender is hidden). */
  visibleCriteria: CriterionResult[];
  visiblePassed: number;
};

/**
 * Labels that take part in matching but are not shown as comparison rows.
 */
const HIDDEN_CRITERION_LABELS = new Set(["Gender"]);

export type MutualPairCandidate<
  T extends PersonWithPreference = PersonWithPreference
> = {
  personA: T;
  personB: T;
  score: number;
};

/**
 * Evaluates every unordered pair of active profiles once and returns
 * the pairs where both people accept each other. Results are ordered
 * deterministically by score (highest first) and then profile codes.
 */
export function findMutualPairCandidates<
  T extends PersonWithPreference
>(people: T[]): MutualPairCandidate<T>[] {
  const orderedPeople = [...people]
    .filter((person) => person.active)
    .sort((first, second) =>
      first.profile_code.localeCompare(second.profile_code)
    );

  const pairs: MutualPairCandidate<T>[] = [];

  for (
    let firstIndex = 0;
    firstIndex < orderedPeople.length;
    firstIndex += 1
  ) {
    const firstPerson = orderedPeople[firstIndex];

    for (
      let secondIndex = firstIndex + 1;
      secondIndex < orderedPeople.length;
      secondIndex += 1
    ) {
      const secondPerson = orderedPeople[secondIndex];

      const firstAcceptsSecond = evaluateProfile(
        secondPerson,
        firstPerson.preferences
      );

      if (!firstAcceptsSecond.passed) {
        continue;
      }

      const secondAcceptsFirst = evaluateProfile(
        firstPerson,
        secondPerson.preferences
      );

      if (!secondAcceptsFirst.passed) {
        continue;
      }

      pairs.push({
        personA: firstPerson,
        personB: secondPerson,
        score: calculateMatchScore(firstPerson, secondPerson),
      });
    }
  }

  return pairs.sort(
    (first, second) =>
      second.score - first.score ||
      first.personA.profile_code.localeCompare(
        second.personA.profile_code
      ) ||
      first.personB.profile_code.localeCompare(
        second.personB.profile_code
      )
  );
}

export function findMutualMatches(
  selectedPerson: PersonWithPreference,
  allPeople: PersonWithPreference[]
): MutualMatch[] {
  return allPeople
    .filter(
      (candidate) =>
        candidate.id !== selectedPerson.id &&
        candidate.active
    )
    .map((candidate) => {
      const selectedAcceptsCandidate = evaluateProfile(
        candidate,
        selectedPerson.preferences
      );

      const candidateAcceptsSelected = evaluateProfile(
        selectedPerson,
        candidate.preferences
      );

      return {
        candidate,
        selectedAcceptsCandidate,
        candidateAcceptsSelected,
        score: calculateMatchScore(
          selectedPerson,
          candidate
        ),
      };
    })
    .filter(
      (result) =>
        result.selectedAcceptsCandidate.passed &&
        result.candidateAcceptsSelected.passed
    )
    .sort(
      (first, second) =>
        second.score - first.score ||
        first.candidate.profile_code.localeCompare(
          second.candidate.profile_code
        )
    );
}

/**
 * Lists every active candidate matching the selected person's preferred
 * gender, evaluated against the selected person's preferences. Unlike
 * findMutualMatches this does not hide near matches: every candidate is
 * returned, ranked by visible criteria passed, then mutual fit, then score.
 */
export function findRankedCandidates(
  selectedPerson: PersonWithPreference,
  allPeople: PersonWithPreference[]
): RankedCandidate[] {
  const preferredGender = normalize(
    selectedPerson.preferences.preferred_gender
  );

  return allPeople
    .filter(
      (candidate) =>
        candidate.id !== selectedPerson.id &&
        candidate.active &&
        normalize(candidate.gender) === preferredGender
    )
    .map((candidate) => {
      const selectedAcceptsCandidate = evaluateProfile(
        candidate,
        selectedPerson.preferences
      );

      const candidateAcceptsSelected = evaluateProfile(
        selectedPerson,
        candidate.preferences
      );

      const visibleCriteria =
        selectedAcceptsCandidate.criteria.filter(
          (criterion) =>
            !HIDDEN_CRITERION_LABELS.has(criterion.label)
        );

      return {
        candidate,
        selectedAcceptsCandidate,
        candidateAcceptsSelected,
        visibleCriteria,
        visiblePassed: visibleCriteria.filter(
          (criterion) => criterion.passed
        ).length,
        mutual:
          selectedAcceptsCandidate.passed &&
          candidateAcceptsSelected.passed,
        score: calculateMatchScore(selectedPerson, candidate),
      };
    })
    .sort(
      (first, second) =>
        second.visiblePassed - first.visiblePassed ||
        Number(second.mutual) - Number(first.mutual) ||
        second.score - first.score ||
        first.candidate.profile_code.localeCompare(
          second.candidate.profile_code
        )
    );
}

export function evaluateProfile(
  profile: MatchPerson,
  preference: PartnerPreference
): DirectionalEvaluation {
  const age = calculateAge(profile.date_of_birth);

  const criteria: CriterionResult[] = [
    {
      label: "Gender",
      passed:
        normalize(profile.gender) ===
        normalize(preference.preferred_gender),
      expected: formatValue(preference.preferred_gender),
      actual: formatValue(profile.gender),
    },
    {
      label: "Age",
      passed:
        age >= preference.min_age &&
        age <= preference.max_age,
      expected: `${preference.min_age}–${preference.max_age}`,
      actual: String(age),
    },
    {
      label: "Height",
      passed:
        profile.height_cm >= preference.min_height_cm &&
        profile.height_cm <= preference.max_height_cm,
      expected: `${preference.min_height_cm}–${preference.max_height_cm} cm`,
      actual: `${profile.height_cm} cm`,
    },
    {
      label: "Diet",
      passed: includesOrAny(
        preference.accepted_diets,
        profile.diet
      ),
      expected: listOrAny(preference.accepted_diets),
      actual: formatValue(profile.diet),
    },
    {
      label: "Education",
      passed:
        profile.education_rank >=
        preference.minimum_education_rank,
      expected: `${educationLabel(
        preference.minimum_education_rank
      )} or higher`,
      actual: educationLabel(profile.education_rank),
    },
    {
      label: "Country",
      passed: includesOrAny(
        preference.accepted_countries,
        profile.country
      ),
      expected: listOrAny(
        preference.accepted_countries
      ),
      actual: profile.country,
    },
    {
      label: "City",
      passed: includesOrAny(
        preference.accepted_cities,
        profile.city
      ),
      expected: listOrAny(preference.accepted_cities),
      actual: profile.city,
    },
  ];

  return {
    passed: criteria.every((criterion) => criterion.passed),
    criteria,
  };
}

export function calculateMatchScore(
  firstPerson: MatchPerson,
  secondPerson: MatchPerson
): number {
  let score = 70;

  if (
    normalize(firstPerson.city) ===
    normalize(secondPerson.city)
  ) {
    score += 15;
  } else if (
    normalize(firstPerson.country) ===
    normalize(secondPerson.country)
  ) {
    score += 10;
  }

  if (
    normalize(firstPerson.diet) ===
    normalize(secondPerson.diet)
  ) {
    score += 10;
  }

  if (
    Math.abs(
      firstPerson.education_rank -
        secondPerson.education_rank
    ) <= 1
  ) {
    score += 5;
  }

  return Math.min(score, 100);
}

function includesOrAny(
  acceptedValues: string[],
  actualValue: string
): boolean {
  if (acceptedValues.length === 0) {
    return true;
  }

  return acceptedValues.some(
    (value) => normalize(value) === normalize(actualValue)
  );
}

function listOrAny(values: string[]): string {
  if (values.length === 0) {
    return "Any";
  }

  return values.map(formatValue).join(", ");
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export function calculateAge(
  dateOfBirth: string,
  referenceDate = new Date()
): number {
  const birthDate = new Date(`${dateOfBirth}T00:00:00Z`);

  let age =
    referenceDate.getUTCFullYear() -
    birthDate.getUTCFullYear();

  const birthdayNotReached =
    referenceDate.getUTCMonth() <
      birthDate.getUTCMonth() ||
    (referenceDate.getUTCMonth() ===
      birthDate.getUTCMonth() &&
      referenceDate.getUTCDate() <
        birthDate.getUTCDate());

  if (birthdayNotReached) {
    age -= 1;
  }

  return age;
}

export function educationLabel(rank: number): string {
  const labels: Record<number, string> = {
    1: "High school",
    2: "Diploma",
    3: "Bachelor's",
    4: "Master's",
    5: "Doctorate",
    6: "Professional qualification",
  };

  return labels[rank] ?? "Unknown";
}

export function formatValue(value: string): string {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}