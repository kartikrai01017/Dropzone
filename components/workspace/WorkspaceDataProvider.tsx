"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { DemoClass } from "@/lib/classes";
import { INITIAL_CLASSES } from "@/lib/classes";
import type { DemoActivity, NewActivity } from "@/lib/documents";
import { makeActivity } from "@/lib/documents";
import { readLocal, STORAGE_KEYS, writeLocal } from "@/lib/storage";
import type { SavedProfile } from "@/lib/profile";
import { ROLE_LABELS } from "@/lib/profile";
import {
  avatarMark,
  BADGE_DEFINITIONS,
  CLASS_MEMBERS,
  makeId,
  MEMBER_BADGES,
  SEED_CATCHUP,
  SEED_COMMENTS,
  SEED_DIGEST,
  SEED_LIBRARY,
  SEED_LIBRARY_PREFS,
  type BadgeDefinition,
  type BadgeProgress,
  type CatchupItem,
  type Comment,
  type DigestPrefs,
  type LibraryFile,
  type LibraryPrefs,
} from "@/lib/workspace";

export type DeadlineItem = { id?: string; title: string; subject: string; date: string; time: string; documentId?: string };

export type WorkspaceData = {
  classes: DemoClass[];
  selectedClass: string;
  documents: LibraryFile[];
  activeDocuments: LibraryFile[];
  myDocuments: LibraryFile[];
  savedDocuments: LibraryFile[];
  deletedDocuments: LibraryFile[];
  uploadedDocuments: LibraryFile[];
  deadlines: DeadlineItem[];
  activity: DemoActivity[];
  comments: Comment[];
  catchup: CatchupItem[];
  digest: DigestPrefs;
  badgeDefinitions: BadgeDefinition[];
  earnedBadges: BadgeDefinition[];
  badgeProgress: Record<string, BadgeProgress>;
  members: typeof CLASS_MEMBERS;
  profile: SavedProfile;
  profileDisplay: {
    name: string;
    shortName: string;
    avatarMark: string;
    roleLabel: string;
    email: string;
  } | null;
  currentUserName: string;
  currentUserMark: string;
  unreadCatchupCount: number;
  storageUsedBytes: number;
  selectClass: (name: string) => void;
  joinClass: (item: DemoClass) => void;
  createClass: (item: DemoClass) => void;
  addUploadedDocument: (item: LibraryFile) => void;
  deleteDocument: (id: string) => void;
  restoreDocument: (id: string) => void;
  toggleSaved: (id: string) => void;
  toggleImportant: (id: string) => void;
  isImportant: (id: string) => boolean;
  addDeadline: (item: DeadlineItem) => void;
  recordActivity: (input: NewActivity) => void;
  addComment: (input: { documentId: string; body: string; parentId?: string; page?: number }) => Comment;
  markHelpful: (commentId: string) => void;
  toggleReaction: (commentId: string, reaction: string) => void;
  resolveThread: (commentId: string) => void;
  markCatchupRead: (id: string) => void;
  markCatchupUnread: (id: string) => void;
  markAllCatchupRead: () => void;
  setDigest: (next: DigestPrefs) => void;
  setProfileFromEvent: (detail: SavedProfile | undefined) => void;
  memberBadges: (name: string) => string[];
};

const WorkspaceDataContext = createContext<WorkspaceData | null>(null);

function samePerson(author: string, currentUserName: string): boolean {
  return author === currentUserName || (currentUserName !== "Alex Rivera" && author === "Alex Rivera");
}

export function WorkspaceDataProvider({ children }: { children: ReactNode }) {
  const [classes, setClasses] = useState<DemoClass[]>(INITIAL_CLASSES);
  const [selectedClass, setSelectedClass] = useState(INITIAL_CLASSES[0].name);
  const [uploadedDocuments, setUploadedDocuments] = useState<LibraryFile[]>([]);
  const [libraryPrefs, setLibraryPrefs] = useState<LibraryPrefs>(SEED_LIBRARY_PREFS);
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
  const [activity, setActivity] = useState<DemoActivity[]>([]);
  const [comments, setComments] = useState<Comment[]>(SEED_COMMENTS);
  const [catchup, setCatchup] = useState<CatchupItem[]>(SEED_CATCHUP);
  const [digest, setDigestState] = useState<DigestPrefs>(SEED_DIGEST);
  const [profile, setProfile] = useState<SavedProfile>({});

  useEffect(() => {
    setClasses(readLocal<DemoClass[]>(STORAGE_KEYS.classes, INITIAL_CLASSES));
    setSelectedClass(readLocal<string>(STORAGE_KEYS.selectedClass, INITIAL_CLASSES[0].name));
    const savedUploads = readLocal<LibraryFile[]>(STORAGE_KEYS.uploadedDocuments, []);
    setUploadedDocuments(
      savedUploads.map((doc) => ({
        ...doc,
        ownerId: doc.ownerId || "me",
        createdAt: doc.createdAt || new Date().toISOString(),
        version: doc.version || 1,
      })),
    );
    setLibraryPrefs(readLocal<LibraryPrefs>(STORAGE_KEYS.libraryPrefs, SEED_LIBRARY_PREFS));
    const savedDeadlines = readLocal<Array<{ title: string; subject: string; date: string; time: string; id?: string; documentId?: string }>>(STORAGE_KEYS.deadlines, []);
    setDeadlines(savedDeadlines.map((d, i) => ({ ...d, id: d.id || `${d.title}-${d.date}-${i}` })));
    setActivity(readLocal<DemoActivity[]>(STORAGE_KEYS.activity, []));
    setComments(readLocal<Comment[]>(STORAGE_KEYS.comments, SEED_COMMENTS));
    setCatchup(readLocal<CatchupItem[]>(STORAGE_KEYS.catchup, SEED_CATCHUP));
    setDigestState(readLocal<DigestPrefs>(STORAGE_KEYS.digest, SEED_DIGEST));
    try {
      setProfile(JSON.parse(localStorage.getItem(STORAGE_KEYS.onboarding) || "{}") as SavedProfile);
    } catch {
      setProfile({});
    }
  }, []);

  const profileDisplay = useMemo(() => {
    const name = (profile.name || "").trim();
    if (!name) return null;
    const shortName = name.split(/\s+/)[0] || name;
    const parts = name.split(/\s+/).filter(Boolean);
    const mark = ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "U";
    const roleLabel = ROLE_LABELS[profile.role || "student"] || ROLE_LABELS.student;
    const email = `${name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@uni.edu`;
    return { name, shortName, avatarMark: mark, roleLabel, email };
  }, [profile]);

  const currentUserName = profileDisplay?.name || "Alex Rivera";
  const currentUserMark = profileDisplay?.avatarMark || avatarMark(currentUserName);

  const documents = useMemo(() => {
    const seen = new Set<string>();
    const merged: LibraryFile[] = [];
    for (const doc of [...uploadedDocuments, ...SEED_LIBRARY]) {
      if (seen.has(doc.id)) continue;
      seen.add(doc.id);
      merged.push({
        ...doc,
        saved: libraryPrefs.savedIds.includes(doc.id),
        important: libraryPrefs.importantIds.includes(doc.id),
        deletedAt: libraryPrefs.deletedIds.includes(doc.id) ? doc.deletedAt || "removed" : doc.deletedAt,
      });
    }
    return merged;
  }, [uploadedDocuments, libraryPrefs]);

  const activeDocuments = useMemo(() => documents.filter((doc) => !doc.deletedAt), [documents]);
  const myDocuments = useMemo(
    () => activeDocuments.filter((doc) => doc.ownerId === "me" || doc.uploader === currentUserName),
    [activeDocuments, currentUserName],
  );
  const savedDocuments = useMemo(
    () => activeDocuments.filter((doc) => doc.saved && !myDocuments.some((mine) => mine.id === doc.id)),
    [activeDocuments, myDocuments],
  );
  const deletedDocuments = useMemo(() => documents.filter((doc) => doc.deletedAt), [documents]);

  const selectClass = useCallback((name: string) => {
    setSelectedClass(name);
    writeLocal(STORAGE_KEYS.selectedClass, name);
  }, []);

  const joinClass = useCallback((item: DemoClass) => {
    setClasses((prev) => {
      const next = prev.some((c) => c.name === item.name) ? prev : [...prev, item];
      writeLocal(STORAGE_KEYS.classes, next);
      return next;
    });
    setSelectedClass(item.name);
    writeLocal(STORAGE_KEYS.selectedClass, item.name);
  }, []);

  const createClass = useCallback((item: DemoClass) => {
    setClasses((prev) => {
      const next = [...prev, item];
      writeLocal(STORAGE_KEYS.classes, next);
      return next;
    });
    setSelectedClass(item.name);
    writeLocal(STORAGE_KEYS.selectedClass, item.name);
  }, []);

  const recordActivity = useCallback((input: NewActivity) => {
    const activityItem = makeActivity(input, currentUserName);
    setActivity((prev) => {
      const next = [activityItem, ...prev];
      writeLocal(STORAGE_KEYS.activity, next);
      return next;
    });
    return activityItem;
  }, [currentUserName]);

  const updateLibraryPrefs = useCallback((updater: (prev: LibraryPrefs) => LibraryPrefs) => {
    setLibraryPrefs((prev) => {
      const next = updater(prev);
      writeLocal(STORAGE_KEYS.libraryPrefs, next);
      return next;
    });
  }, []);

  const addUploadedDocument = useCallback((item: LibraryFile) => {
    const nextItem: LibraryFile = {
      ...item,
      ownerId: "me",
      createdAt: item.createdAt || new Date().toISOString(),
      version: item.version || 1,
      quality: item.quality ?? false,
    };
    setUploadedDocuments((prev) => {
      const next = [nextItem, ...prev.filter((doc) => doc.id !== nextItem.id)];
      writeLocal(STORAGE_KEYS.uploadedDocuments, next);
      return next;
    });
  }, []);

  const deleteDocument = useCallback((id: string) => {
    updateLibraryPrefs((prev) => ({ ...prev, deletedIds: Array.from(new Set([...prev.deletedIds, id])) }));
  }, [updateLibraryPrefs]);

  const restoreDocument = useCallback((id: string) => {
    updateLibraryPrefs((prev) => ({ ...prev, deletedIds: prev.deletedIds.filter((item) => item !== id) }));
  }, [updateLibraryPrefs]);

  const toggleSaved = useCallback((id: string) => {
    updateLibraryPrefs((prev) => ({
      ...prev,
      savedIds: prev.savedIds.includes(id) ? prev.savedIds.filter((item) => item !== id) : [...prev.savedIds, id],
    }));
  }, [updateLibraryPrefs]);

  const toggleImportant = useCallback((id: string) => {
    updateLibraryPrefs((prev) => ({
      ...prev,
      importantIds: prev.importantIds.includes(id) ? prev.importantIds.filter((item) => item !== id) : [...prev.importantIds, id],
    }));
  }, [updateLibraryPrefs]);

  const isImportant = useCallback((id: string) => libraryPrefs.importantIds.includes(id), [libraryPrefs.importantIds]);

  const addDeadline = useCallback((item: DeadlineItem) => {
    setDeadlines((prev) => {
      const id = item.id || `${item.title}-${item.date}-${Date.now()}`;
      const next = [{ ...item, id }, ...prev];
      writeLocal(STORAGE_KEYS.deadlines, next.map(({ documentId, ...rest }) => rest));
      return next;
    });
  }, []);

  const addComment = useCallback((input: { documentId: string; body: string; parentId?: string; page?: number }) => {
    const item: Comment = {
      id: makeId("c"),
      documentId: input.documentId,
      parentId: input.parentId,
      author: currentUserName,
      authorMark: currentUserMark,
      body: input.body.trim(),
      createdAt: new Date().toISOString(),
      page: input.page,
      helpful: 0,
      helpfulBy: [],
      reactions: [],
    };
    setComments((prev) => {
      const next = [...prev, item];
      writeLocal(STORAGE_KEYS.comments, next);
      return next;
    });
    recordActivity({
      title: input.parentId ? `Reply on a class document` : `New comment on a class document`,
      detail: input.body.trim().slice(0, 110),
      type: "comment",
      documentId: input.documentId,
    });
    return item;
  }, [currentUserName, currentUserMark, recordActivity]);

  const markHelpful = useCallback((commentId: string) => {
    setComments((prev) => {
      const next = prev.map((comment) => {
        if (comment.id !== commentId) return comment;
        if (comment.author === currentUserName) return comment;
        const by = comment.helpfulBy || [];
        const has = by.includes(currentUserName);
        const helpfulBy = has ? by.filter((name) => name !== currentUserName) : [...by, currentUserName];
        return { ...comment, helpfulBy, helpful: helpfulBy.length };
      });
      writeLocal(STORAGE_KEYS.comments, next);
      return next;
    });
  }, [currentUserName]);

  const toggleReaction = useCallback((commentId: string, reaction: string) => {
    setComments((prev) => {
      const next = prev.map((comment) => {
        if (comment.id !== commentId) return comment;
        const reactions = comment.reactions || [];
        return {
          ...comment,
          reactions: reactions.includes(reaction) ? reactions.filter((item) => item !== reaction) : [...reactions, reaction],
        };
      });
      writeLocal(STORAGE_KEYS.comments, next);
      return next;
    });
  }, []);

  const resolveThread = useCallback((commentId: string) => {
    setComments((prev) => {
      const next = prev.map((comment) => {
        if (comment.id !== commentId) return comment;
        return {
          ...comment,
          resolved: !comment.resolved,
          resolvedBy: comment.resolved ? undefined : currentUserName,
        };
      });
      writeLocal(STORAGE_KEYS.comments, next);
      return next;
    });
  }, [currentUserName]);

  const markCatchupRead = useCallback((id: string) => {
    setCatchup((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, read: true } : item));
      writeLocal(STORAGE_KEYS.catchup, next);
      return next;
    });
  }, []);

  const markCatchupUnread = useCallback((id: string) => {
    setCatchup((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, read: false } : item));
      writeLocal(STORAGE_KEYS.catchup, next);
      return next;
    });
  }, []);

  const markAllCatchupRead = useCallback(() => {
    setCatchup((prev) => {
      const next = prev.map((item) => ({ ...item, read: true }));
      writeLocal(STORAGE_KEYS.catchup, next);
      return next;
    });
  }, []);

  const setDigest = useCallback((next: DigestPrefs) => {
    setDigestState(next);
    writeLocal(STORAGE_KEYS.digest, next);
  }, []);

  const setProfileFromEvent = useCallback((detail: SavedProfile | undefined) => {
    if (detail?.className) {
      selectClass(detail.className);
    }
    try {
      setProfile(JSON.parse(localStorage.getItem(STORAGE_KEYS.onboarding) || "{}") as SavedProfile);
    } catch {
      /* ignore */
    }
  }, [selectClass]);

  const unreadCatchupCount = useMemo(() => catchup.filter((item) => !item.read).length, [catchup]);

  const badgeProgress = useMemo<Record<string, BadgeProgress>>(() => {
    const myComments = comments.filter((comment) => samePerson(comment.author, currentUserName));
    const helpfulCount = myComments.reduce(
      (total, comment) => total + (comment.helpfulBy || []).filter((name) => !samePerson(name, comment.author)).length,
      0,
    );
    const qualityFiles = activeDocuments.filter((doc) => doc.ownerId === "me" && doc.quality).length;
    const myThreads = comments.filter((comment) => !comment.parentId && samePerson(comment.author, currentUserName));
    const maxParticipants = myThreads.reduce((max, thread) => {
      const participants = new Set([
        thread.author,
        ...comments.filter((reply) => reply.parentId === thread.id).map((reply) => reply.author),
      ]);
      return Math.max(max, participants.size);
    }, 0);

    return {
      "first-drop": { current: qualityFiles, target: 1, earned: qualityFiles >= 1 },
      "good-catch": { current: helpfulCount, target: 1, earned: helpfulCount >= 1 },
      "conversation-starter": { current: maxParticipants, target: 3, earned: maxParticipants >= 3 },
      curator: { current: qualityFiles, target: 5, earned: qualityFiles >= 5 },
      anchor: { current: helpfulCount, target: 10, earned: helpfulCount >= 10 },
      "welcome-wagon": { current: 0, target: 1, earned: false },
    };
  }, [comments, activeDocuments, currentUserName]);

  const earnedBadges = useMemo(
    () => BADGE_DEFINITIONS.filter((badge) => badgeProgress[badge.key]?.earned),
    [badgeProgress],
  );

  const memberBadges = useCallback((name: string) => {
    if (samePerson(name, currentUserName)) return earnedBadges.map((badge) => badge.key);
    return MEMBER_BADGES[name] || [];
  }, [currentUserName, earnedBadges]);

  const storageUsedBytes = useMemo(
    () => myDocuments.reduce((total, doc) => total + (doc.sizeBytes || 0), 0),
    [myDocuments],
  );

  const value = useMemo<WorkspaceData>(() => ({
    classes,
    selectedClass,
    documents,
    activeDocuments,
    myDocuments,
    savedDocuments,
    deletedDocuments,
    uploadedDocuments,
    deadlines,
    activity,
    comments,
    catchup,
    digest,
    badgeDefinitions: BADGE_DEFINITIONS,
    earnedBadges,
    badgeProgress,
    members: CLASS_MEMBERS,
    profile,
    profileDisplay,
    currentUserName,
    currentUserMark,
    unreadCatchupCount,
    storageUsedBytes,
    selectClass,
    joinClass,
    createClass,
    addUploadedDocument,
    deleteDocument,
    restoreDocument,
    toggleSaved,
    toggleImportant,
    isImportant,
    addDeadline,
    recordActivity,
    addComment,
    markHelpful,
    toggleReaction,
    resolveThread,
    markCatchupRead,
    markCatchupUnread,
    markAllCatchupRead,
    setDigest,
    setProfileFromEvent,
    memberBadges,
  }), [
    classes, selectedClass, documents, activeDocuments, myDocuments, savedDocuments, deletedDocuments, uploadedDocuments,
    deadlines, activity, comments, catchup, digest, earnedBadges, badgeProgress, profile,
    profileDisplay, currentUserName, currentUserMark, unreadCatchupCount, storageUsedBytes,
    selectClass, joinClass, createClass, addUploadedDocument, deleteDocument, restoreDocument, toggleSaved,
    toggleImportant, isImportant, addDeadline, recordActivity, addComment, markHelpful, toggleReaction,
    resolveThread, markCatchupRead, markCatchupUnread,
    markAllCatchupRead, setDigest, setProfileFromEvent, memberBadges,
  ]);

  return <WorkspaceDataContext.Provider value={value}>{children}</WorkspaceDataContext.Provider>;
}

export function useWorkspaceData(): WorkspaceData {
  const ctx = useContext(WorkspaceDataContext);
  if (!ctx) throw new Error("useWorkspaceData must be used within WorkspaceDataProvider");
  return ctx;
}
