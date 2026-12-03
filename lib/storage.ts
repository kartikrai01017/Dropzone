export const STORAGE_KEYS = {
  classes: "dropzone.classes",
  selectedClass: "dropzone.selectedClass",
  uploadedDocuments: "dropzone.uploadedDocuments",
  deadlines: "dropzone.deadlines",
  activity: "dropzone.activity",
  onboarding: "dropzone.onboarding.v1",
  libraryPrefs: "dropzone.libraryPrefs.v1",
  comments: "dropzone.comments.v1",
  catchup: "dropzone.catchup.v1",
  digest: "dropzone.digest.v1",
} as const;

export function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char)
  );
}

export function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable */
  }
}
