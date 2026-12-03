export type DemoDocument = {
  id: string;
  title: string;
  subject: string;
  type: string;
  uploader: string;
  updated: string;
  size?: string;
  description?: string;
};

export type DeadlineItem = { id?: string; title: string; subject: string; date: string; time: string; documentId?: string };

export type ActivityType = "upload" | "comment" | "annotation" | "important" | "deadline";

export type DemoActivity = {
  id: string;
  title: string;
  detail: string;
  type: ActivityType;
  time: string;
  documentId?: string;
  person: string;
};

export type NewActivity = Omit<DemoActivity, "id" | "time" | "person">;

export function makeActivity(input: NewActivity, person = "Alex Rivera"): DemoActivity {
  return { ...input, id: String(Date.now()), time: "Just now", person };
}

export function documentTypeFromFileName(name: string, mime = ""): "pdf" | "slide" | "doc" | "note" {
  const lower = name.toLowerCase();
  if (mime.includes("pdf") || lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) return "slide";
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "doc";
  return "doc";
}

export function formatDateLabel(date: string, time: string): string {
  return new Date(`${date}T${time}`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatFileSize(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
