import seedDocuments from "@/lib/documents.json";

export type FileKind = "pdf" | "note" | "slide" | "doc" | "image";

export type LibraryFile = {
  id: string;
  title: string;
  subject: string;
  type: FileKind | string;
  uploader: string;
  updated: string;
  description?: string;
  size?: string;
  sizeBytes?: number;
  mimeType?: string;
  fileName?: string;
  createdAt: string;
  version?: number;
  ownerId?: string;
  saved?: boolean;
  important?: boolean;
  deletedAt?: string;
  quality?: boolean;
  pages?: number;
};

export type Comment = {
  id: string;
  documentId: string;
  parentId?: string;
  author: string;
  authorMark: string;
  body: string;
  createdAt: string;
  page?: number;
  resolved?: boolean;
  resolvedBy?: string;
  reactions?: string[];
  helpful?: number;
  helpfulBy?: string[];
};

export type CatchupKind = "mention" | "reply" | "deadline" | "file" | "comment" | "recognition";

export type CatchupItem = {
  id: string;
  type: CatchupKind;
  title: string;
  detail: string;
  reason: string;
  createdAt: string;
  documentId?: string;
  priority: number;
  read?: boolean;
};

export type BadgeLevel = "bronze" | "silver" | "gold";

export type BadgeDefinition = {
  key: string;
  name: string;
  level: BadgeLevel;
  description: string;
  criteria: string;
  target: number;
  icon: string;
};

export type BadgeProgress = {
  current: number;
  target: number;
  earned: boolean;
};

export type DigestPrefs = {
  frequency: "daily" | "weekly" | "off";
  email: boolean;
};

export type LibraryPrefs = {
  savedIds: string[];
  deletedIds: string[];
  importantIds: string[];
  lastViewed: string[];
};

export type Member = {
  name: string;
  mark: string;
  role: "admin" | "student";
  detail: string;
};

export const CLASS_STORAGE_BYTES = 5 * 1024 * 1024 * 1024;
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

const SUBJECT_NAMES: Record<string, string> = {
  AOA: "Design and Analysis of Algorithms",
  OOP: "Data Structures",
  DBMS: "Database Management",
  "Discrete Math": "Discrete Mathematics",
  General: "Other",
  Other: "Other",
};

const DOC_DATES: Record<string, string> = {
  "module-4-notes": "2026-10-22",
  "section-4-2-marked-important": "2026-10-22",
  "lab-3-walkthrough": "2026-10-21",
  "midterm-review-deck": "2026-10-20",
  "quiz-2-solutions": "2026-10-19",
  "midterm-study-guide": "2026-10-18",
  "binary-trees-cheat-sheet": "2026-10-16",
  "graph-algorithms-recap": "2026-10-17",
  "dbms-normalization-notes": "2026-10-18",
  "isolation-levels-discussion": "2026-10-19",
  "week-6-revision-checklist": "2026-10-19",
  "logic-and-proofs-slides": "2026-10-15",
  "set-theory-summary": "2026-10-14",
  "course-syllabus": "2026-09-01",
  "academic-calendar-2026": "2026-09-02",
  "group-project-guidelines": "2026-10-05",
};

const ALEX_FILES: LibraryFile[] = [
  {
    id: "alex-aoa-formula-sheet",
    title: "AOA Formula Sheet",
    subject: "Design and Analysis of Algorithms",
    type: "note",
    uploader: "Alex Rivera",
    updated: "Nov 20",
    description: "One-page recap of master theorem cases, recurrences and graph bounds.",
    size: "1.4 MB",
    sizeBytes: 1_468_006,
    mimeType: "text/markdown",
    fileName: "aoa-formula-sheet.md",
    createdAt: "2026-11-20T10:15:00.000Z",
    version: 1,
    ownerId: "me",
    quality: true,
    pages: 4,
  },
  {
    id: "alex-dbms-er-notes",
    title: "DBMS ER Diagram Notes",
    subject: "Database Management",
    type: "pdf",
    uploader: "Alex Rivera",
    updated: "Nov 10",
    description: "Weak entities, participation constraints and the lab 2 examples.",
    size: "2.1 MB",
    sizeBytes: 2_202_010,
    mimeType: "application/pdf",
    fileName: "dbms-er-diagram-notes.pdf",
    createdAt: "2026-11-10T14:40:00.000Z",
    version: 1,
    ownerId: "me",
    quality: true,
    pages: 7,
  },
];

export const SEED_LIBRARY: LibraryFile[] = [
  ...(seedDocuments as Array<{
    id: string;
    title: string;
    subject: string;
    type: string;
    uploader: string;
    updated: string;
    description?: string;
  }>).map((doc) => {
    const createdAt = `${DOC_DATES[doc.id] || "2026-10-01"}T10:00:00.000Z`;
    return {
      ...doc,
      subject: SUBJECT_NAMES[doc.subject] || doc.subject,
      type: doc.type,
      createdAt,
      updated: formatShortDate(createdAt),
      version: 1,
      ownerId: doc.uploader === "Alex Rivera" ? "me" : undefined,
      quality: false,
    };
  }),
  ...ALEX_FILES,
];

export const SEED_COMMENTS: Comment[] = [
  {
    id: "c-module-4-priya",
    documentId: "module-4-notes",
    author: "Priya Raman",
    authorMark: "PR",
    body: "Has anyone worked through the recurrence in section 4.2? I keep getting T(n) = 2T(n/2) + n, but the notes say it should collapse to n log n.",
    createdAt: "2026-12-02T09:10:00.000Z",
    page: 12,
    helpful: 2,
    helpfulBy: ["Aisha Bello", "Alex Rivera"],
    reactions: ["👍"],
  },
  {
    id: "c-module-4-alex",
    documentId: "module-4-notes",
    parentId: "c-module-4-priya",
    author: "Alex Rivera",
    authorMark: "AR",
    body: "The trick is to substitute n = 2^k, then the recurrence unrolls to k levels of n work. That gives n log n. I added the steps as a page note too.",
    createdAt: "2026-12-02T09:22:00.000Z",
    page: 12,
    helpful: 4,
    helpfulBy: ["Priya Raman", "Aisha Bello", "Marcus Lee", "Jordan Kim"],
    reactions: ["🙌"],
  },
  {
    id: "c-module-4-aisha",
    documentId: "module-4-notes",
    parentId: "c-module-4-priya",
    author: "Aisha Bello",
    authorMark: "AB",
    body: "This helped — thanks Alex! The substitution step was the part I was missing.",
    createdAt: "2026-12-02T09:40:00.000Z",
    page: 12,
    helpful: 1,
    helpfulBy: ["Priya Raman"],
  },
  {
    id: "c-module-4-dev",
    documentId: "module-4-notes",
    author: "Dev Patel",
    authorMark: "DP",
    body: "Does the midterm cover graph coloring, or only the traversal algorithms?",
    createdAt: "2026-12-01T15:05:00.000Z",
    page: 18,
    resolved: true,
    resolvedBy: "Priya Raman",
    helpful: 1,
    helpfulBy: ["Dev Patel"],
  },
  {
    id: "c-module-4-priya-answer",
    documentId: "module-4-notes",
    parentId: "c-module-4-dev",
    author: "Priya Raman",
    authorMark: "PR",
    body: "Prof. Chen said graph coloring is fair game. It is on the review slide near the end.",
    createdAt: "2026-12-01T15:20:00.000Z",
    page: 18,
    helpful: 1,
    helpfulBy: ["Dev Patel"],
  },
  {
    id: "c-dbms-marcus",
    documentId: "dbms-normalization-notes",
    author: "Marcus Lee",
    authorMark: "ML",
    body: "I sketched the 3NF decomposition for the lab schema. The dependency-preserving step is the part I keep second-guessing.",
    createdAt: "2026-12-02T11:30:00.000Z",
    page: 4,
    helpful: 1,
    helpfulBy: ["Nadia Rahman"],
  },
  {
    id: "c-dbms-alex",
    documentId: "dbms-normalization-notes",
    parentId: "c-dbms-marcus",
    author: "Alex Rivera",
    authorMark: "AR",
    body: "Check whether every original FD is still represented after the split. If one disappears, keep the relation that preserves it.",
    createdAt: "2026-12-02T11:48:00.000Z",
    page: 4,
    helpful: 2,
    helpfulBy: ["Marcus Lee", "Imani Cole"],
  },
  {
    id: "c-binary-priya",
    documentId: "binary-trees-cheat-sheet",
    author: "Priya Raman",
    authorMark: "PR",
    body: "Quick reminder: the AVL rotation diagram is on page 2. The red arrows show the first unbalanced node, not the inserted node.",
    createdAt: "2026-12-01T18:10:00.000Z",
    page: 2,
    helpful: 1,
    helpfulBy: ["Alex Rivera"],
  },
  {
    id: "c-alex-aoa",
    documentId: "alex-aoa-formula-sheet",
    author: "Alex Rivera",
    authorMark: "AR",
    body: "I pulled the master theorem cases into one page. Anything missing before I share it with the class?",
    createdAt: "2026-11-21T09:05:00.000Z",
    page: 1,
    helpful: 2,
    helpfulBy: ["Priya Raman", "Aisha Bello"],
  },
  {
    id: "c-alex-aoa-priya",
    documentId: "alex-aoa-formula-sheet",
    parentId: "c-alex-aoa",
    author: "Priya Raman",
    authorMark: "PR",
    body: "This is great. Maybe add the case where a = b and f(n) = n log n? That one tripped me up last term.",
    createdAt: "2026-11-21T09:26:00.000Z",
    page: 1,
    helpful: 1,
    helpfulBy: ["Alex Rivera"],
  },
  {
    id: "c-alex-aoa-aisha",
    documentId: "alex-aoa-formula-sheet",
    parentId: "c-alex-aoa",
    author: "Aisha Bello",
    authorMark: "AB",
    body: "The graph bounds row is exactly what I needed. Saving this for the midterm.",
    createdAt: "2026-11-21T10:02:00.000Z",
    page: 1,
    helpful: 1,
    helpfulBy: ["Alex Rivera"],
  },
  {
    id: "c-alex-dbms",
    documentId: "alex-dbms-er-notes",
    author: "Alex Rivera",
    authorMark: "AR",
    body: "I added the weak-entity examples from today's lab, including the double-diamond notation. Shout if anything looks off.",
    createdAt: "2026-11-10T15:00:00.000Z",
    page: 3,
    helpful: 2,
    helpfulBy: ["Nadia Rahman", "Imani Cole"],
  },
];

export const SEED_CATCHUP: CatchupItem[] = [
  {
    id: "cu-mention",
    type: "mention",
    title: "Priya mentioned you in Module 4 notes",
    detail: "“The trick is to substitute n = 2^k…”",
    reason: "mentioned you",
    createdAt: "2026-12-02T09:22:00.000Z",
    documentId: "module-4-notes",
    priority: 1,
    read: false,
  },
  {
    id: "cu-chat",
    type: "reply",
    title: "Marcus replied to your DBMS note",
    detail: "“Anyone else's DBMS lab failing…”",
    reason: "reply to your work",
    createdAt: "2026-12-02T19:05:00.000Z",
    documentId: "alex-dbms-er-notes",
    priority: 1,
    read: false,
  },
  {
    id: "cu-deadline",
    type: "deadline",
    title: "AOA assignment due Friday",
    detail: "Design and Analysis of Algorithms · 11:59 PM",
    reason: "due Friday",
    createdAt: "2026-12-02T08:00:00.000Z",
    documentId: "module-4-notes",
    priority: 2,
    read: false,
  },
  {
    id: "cu-file",
    type: "file",
    title: "New notes in Data Structures",
    detail: "Priya shared Binary Trees Cheat Sheet",
    reason: "new in Data Structures",
    createdAt: "2026-12-02T07:30:00.000Z",
    documentId: "binary-trees-cheat-sheet",
    priority: 3,
    read: false,
  },
  {
    id: "cu-comment",
    type: "comment",
    title: "Two replies on your DBMS notes",
    detail: "Nadia and Imani replied to your ER diagram thread",
    reason: "follow-up on your work",
    createdAt: "2026-12-01T16:20:00.000Z",
    documentId: "alex-dbms-er-notes",
    priority: 4,
    read: false,
  },
  {
    id: "cu-recognition",
    type: "recognition",
    title: "4 classmates found your comment helpful",
    detail: "On Module 4 notes",
    reason: "recognition",
    createdAt: "2026-12-01T12:00:00.000Z",
    documentId: "module-4-notes",
    priority: 5,
    read: false,
  },
  {
    id: "cu-quiz",
    type: "file",
    title: "Quiz 2 solutions added",
    detail: "Nadia shared Quiz 2 Solutions",
    reason: "new in Database Management",
    createdAt: "2026-11-29T10:00:00.000Z",
    documentId: "quiz-2-solutions",
    priority: 3,
    read: true,
  },
];

export const SEED_LIBRARY_PREFS: LibraryPrefs = {
  savedIds: ["binary-trees-cheat-sheet", "dbms-normalization-notes"],
  deletedIds: [],
  importantIds: ["module-4-notes"],
  lastViewed: [],
};

export const SEED_DIGEST: DigestPrefs = {
  frequency: "weekly",
  email: true,
};

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    key: "first-drop",
    name: "First Drop",
    level: "bronze",
    description: "Share a file that becomes a real class resource.",
    criteria: "Publish a quality file that stays live for 7 days and is opened by 10 classmates.",
    target: 1,
    icon: "↥",
  },
  {
    key: "good-catch",
    name: "Good Catch",
    level: "bronze",
    description: "Write an answer another classmate found helpful.",
    criteria: "Receive a Helpful mark from a classmate who is not the author.",
    target: 1,
    icon: "✓",
  },
  {
    key: "conversation-starter",
    name: "Conversation Starter",
    level: "bronze",
    description: "Start a thread that brings people in.",
    criteria: "Start a comment thread with 3 or more unique participants.",
    target: 3,
    icon: "◌",
  },
  {
    key: "curator",
    name: "Curator",
    level: "silver",
    description: "Keep the class library useful over time.",
    criteria: "Share 5 quality files.",
    target: 5,
    icon: "▤",
  },
  {
    key: "anchor",
    name: "Anchor",
    level: "silver",
    description: "Become the person classmates can rely on.",
    criteria: "Earn 10 Helpful marks from 5 or more distinct classmates.",
    target: 10,
    icon: "★",
  },
  {
    key: "welcome-wagon",
    name: "Welcome Wagon",
    level: "silver",
    description: "Make a new member feel included.",
    criteria: "Be the first helpful reply to a new member's first post or upload.",
    target: 1,
    icon: "◎",
  },
];

export const MEMBER_BADGES: Record<string, string[]> = {
  "Priya Raman": ["first-drop", "good-catch", "conversation-starter", "curator"],
  "Aisha Bello": ["first-drop", "good-catch", "conversation-starter"],
  "Marcus Lee": ["first-drop", "good-catch"],
  "Dev Patel": ["first-drop"],
  "Nadia Rahman": ["first-drop", "good-catch"],
  "Imani Cole": ["first-drop", "good-catch"],
  "Jordan Kim": ["first-drop"],
  "Prof. Chen": ["first-drop", "curator"],
  "Dr. Patel": ["first-drop"],
};

export const CLASS_MEMBERS: Member[] = [
  { name: "Prof. Chen", mark: "PC", role: "admin", detail: "Instructor · Class admin" },
  { name: "Dr. Patel", mark: "DP", role: "admin", detail: "TA · Section A" },
  { name: "Alex Rivera", mark: "AR", role: "student", detail: "Student · Section A" },
  { name: "Priya Raman", mark: "PR", role: "student", detail: "Student · Section A" },
  { name: "Aisha Bello", mark: "AB", role: "student", detail: "Student · Section B" },
  { name: "Marcus Lee", mark: "ML", role: "student", detail: "Student · Section A" },
  { name: "Dev Patel", mark: "DP", role: "student", detail: "Student · Section B" },
  { name: "Nadia Rahman", mark: "NR", role: "student", detail: "Student · Section A" },
  { name: "Imani Cole", mark: "IC", role: "student", detail: "Student · Section B" },
  { name: "Jordan Kim", mark: "JK", role: "student", detail: "Student · Section A" },
];

export function avatarMark(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "U";
}

export function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently";
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "Just now";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatShortDate(iso);
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "0 MB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function fileTypeLabel(type: string): string {
  if (type === "pdf") return "PDF";
  if (type === "slide") return "Slides";
  if (type === "note") return "Note";
  if (type === "image") return "Image";
  return "Doc";
}

export function badgeByKey(key: string): BadgeDefinition | undefined {
  return BADGE_DEFINITIONS.find((badge) => badge.key === key);
}
