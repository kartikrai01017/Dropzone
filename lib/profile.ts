export type SavedProfile = { name?: string; role?: string; className?: string; goals?: string[] };

export const ROLE_LABELS: Record<string, string> = {
  student: "Student · Section A",
  instructor: "Instructor · Class admin",
  ta: "TA · Section A",
};

export function readSavedProfile(): SavedProfile {
  try {
    return JSON.parse(localStorage.getItem("dropzone.onboarding.v1") || "{}") as SavedProfile;
  } catch {
    return {};
  }
}
