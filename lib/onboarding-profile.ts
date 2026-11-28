export type RoleId = "student" | "instructor" | "ta";
export type GoalId = "find" | "share" | "deadlines" | "people";
export type FrictionId = "files" | "dates" | "questions" | "people";
export type StartId = "search" | "library" | "deadlines";
export type FamiliarityId = "new" | "tried" | "regular";
export type StyleId = "keys" | "clicks";

export type OnboardingProfile = {
  name: string;
  role: RoleId;
  goals: GoalId[];
  friction: FrictionId;
  start: StartId;
  familiarity: FamiliarityId;
  className: string;
  style: StyleId;
  finishedAt?: string;
};

export const ONBOARDING_KEY = "dropzone.onboarding.v1";
export const TUTORIAL_KEY = "dropzone.tutorial.v1";
export const TUTORIAL_PENDING_KEY = "dropzone.tutorial.pending";
export const TUTORIAL_START_EVENT = "dropzone:tutorial:start";
export const TUTORIAL_REPLAY_EVENT = "dropzone:tutorial:replay";

export function readProfile(): OnboardingProfile | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_KEY);
    return raw ? (JSON.parse(raw) as OnboardingProfile) : null;
  } catch {
    return null;
  }
}

export function firstName(value: string) {
  return (value || "").trim().split(/\s+/)[0] || "friend";
}
