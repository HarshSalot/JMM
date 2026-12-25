export const PROFILE_PHOTO_BUCKET = "profile-photos";
export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;

export const MARITAL_STATUS_OPTIONS = [
  "Never married",
  "Divorced",
  "Widowed",
  "Awaiting divorce",
  "Other",
] as const;

export const JAIN_CASTE_OPTIONS = [
  "Digambar",
  "Shwetambar",
  "Sthanakvasi",
  "Terapanthi",
  "Other",
] as const;

export const BLOOD_GROUP_OPTIONS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "Unknown",
] as const;

export const HIGHEST_DEGREE_OPTIONS = [
  "High school",
  "Diploma",
  "Bachelor's",
  "Master's",
  "Doctorate",
  "Professional qualification",
  "Other",
] as const;

export const BIRTH_PLACE_SUGGESTIONS = [
  "Mumbai",
  "Pune",
  "Delhi",
  "Jaipur",
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Rajkot",
  "Indore",
  "Bhopal",
  "Ujjain",
  "Nagpur",
  "Nashik",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Lucknow",
  "Kanpur",
  "Chandigarh",
  "Ludhiana",
  "Amritsar",
  "Toronto",
  "Mississauga",
  "Brampton",
  "Vancouver",
  "Calgary",
  "New York",
  "New Jersey",
  "London",
  "Dubai",
  "Singapore",
  "Sydney",
  "Melbourne",
] as const;

export const HOBBY_SUGGESTIONS = [
  "Reading",
  "Cooking",
  "Travel",
  "Trekking",
  "Music",
  "Dancing",
  "Painting",
  "Photography",
  "Gardening",
  "Yoga",
  "Meditation",
  "Sports",
  "Chess",
  "Movies",
  "Writing",
  "Volunteering",
  "Fitness",
  "Cycling",
  "Swimming",
  "Crafts",
] as const;

export const INTEREST_SUGGESTIONS = [
  "Spirituality",
  "Jain philosophy",
  "Volunteering",
  "Entrepreneurship",
  "Technology",
  "Art and culture",
  "Travel",
  "Food",
  "Fitness",
  "Nature",
  "Podcasts",
  "Books",
  "Music",
  "Photography",
  "Fashion",
  "Investing",
  "Public speaking",
  "Teaching",
  "Community service",
] as const;

function buildGraduationYearOptions() {
  const currentYear = new Date().getFullYear();
  const earliestYear = 1950;

  return Array.from(
    { length: currentYear - earliestYear + 1 },
    (_, index) => currentYear - index
  );
}

export const GRADUATION_YEAR_OPTIONS =
  buildGraduationYearOptions();

export type BiodataValues = {
  marital_status: string | null;
  caste: string | null;
  complexion: string | null;
  blood_group: string | null;

  birth_time: string | null;
  birth_place: string | null;

  father_name: string | null;
  father_job: string | null;
  mother_name: string | null;
  mother_job: string | null;
  siblings: string | null;

  highest_degree: string | null;
  college: string | null;
  graduation_year: number | null;

  hobbies: string | null;
  interests: string | null;
  favourite_food: string | null;

  company: string | null;
  work_location: string | null;
  yearly_income: string | null;

  profile_photo_path: string | null;
};

export type BiodataEditableValues = Omit<
  BiodataValues,
  "profile_photo_path"
>;
