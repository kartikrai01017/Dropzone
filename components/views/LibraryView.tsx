"use client";

import type { JSX, KeyboardEvent } from "react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { BadgePill } from "@/components/workspace/Badges";
import {
  badgeByKey,
  CLASS_STORAGE_BYTES,
  fileTypeLabel,
  formatBytes,
  formatRelativeTime,
  type LibraryFile,
} from "@/lib/workspace";
import { downloadBlob, getFileBlob } from "@/lib/file-store";

type LibraryTab = "class" | "mine";
type KindFilter = "all" | "pdf" | "note" | "slide" | "doc" | "image";
type SortMode = "recent" | "name" | "subject";

const SUBJECT_ORDER = [
  "Data Structures",
  "Database Management",
  "Design and Analysis of Algorithms",
  "Discrete Mathematics",
  "Other",
];

function fileIcon(type: string): JSX.Element {
  if (type === "slide") {
    return <svg viewBox="0 0 24 24"><path d="M3 4h18v12H3z" /><path d="M8 20h8M12 16v4" /></svg>;
  }
  if (type === "note") {
    return <svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>;
  }
  if (type === "image") {
    return <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="m21 15-5-4-9 9" /></svg>;
  }
  if (type === "doc") {
    return <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h4" /></svg>;
  }
  return <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></svg>;
}

function fileClass(type: string): string {
  return type === "image" ? "doc" : type;
}

function sortDocuments(docs: LibraryFile[], mode: SortMode): LibraryFile[] {
  return [...docs].sort((a, b) => {
    if (mode === "name") return a.title.localeCompare(b.title);
    if (mode === "subject") return a.subject.localeCompare(b.subject) || a.title.localeCompare(b.title);
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function LibraryView(): JSX.Element {
  const data = useWorkspaceData();
  const router = useRouter();
  const [tab, setTab] = useState<LibraryTab>("class");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [sort, setSort] = useState<SortMode>("recent");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState("");

  const matches = (doc: LibraryFile) => {
    const q = query.trim().toLowerCase();
    const kindMatch = kind === "all" || doc.type === kind;
    if (!kindMatch) return false;
    if (!q) return true;
    return `${doc.title} ${doc.subject} ${doc.uploader} ${doc.description || ""} ${doc.fileName || ""}`.toLowerCase().includes(q);
  };

  const classDocs = useMemo(
    () => sortDocuments(data.activeDocuments.filter(matches), sort),
    [data.activeDocuments, query, kind, sort],
  );
  const myDocs = useMemo(
    () => sortDocuments(data.myDocuments.filter(matches), sort),
    [data.myDocuments, query, kind, sort],
  );
  const savedDocs = useMemo(
    () => sortDocuments(data.savedDocuments.filter(matches), sort),
    [data.savedDocuments, query, kind, sort],
  );
  const removedDocs = useMemo(
    () => sortDocuments(data.deletedDocuments.filter((doc) => doc.ownerId === "me"), "recent"),
    [data.deletedDocuments],
  );

  const subjects = useMemo(() => {
    const found = Array.from(new Set(data.activeDocuments.map((doc) => doc.subject)));
    return found.sort((a, b) => {
      const ai = SUBJECT_ORDER.indexOf(a);
      const bi = SUBJECT_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a.localeCompare(b);
    });
  }, [data.activeDocuments]);

  const grouped = useMemo(() => {
    const map = new Map<string, LibraryFile[]>();
    for (const doc of classDocs) {
      const list = map.get(doc.subject) || [];
      list.push(doc);
      map.set(doc.subject, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => {
      const ai = SUBJECT_ORDER.indexOf(a);
      const bi = SUBJECT_ORDER.indexOf(b);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a.localeCompare(b);
    });
  }, [classDocs]);

  const openDocument = (id: string) => router.push(`/documents/${id}`);

  const downloadDocument = async (doc: LibraryFile) => {
    const blob = await getFileBlob(doc.id);
    if (!blob) {
      setNotice(`“${doc.title}” is a sample record without a stored binary. Upload a file to preview and download it.`);
      return;
    }
    downloadBlob(blob, doc.fileName || doc.title);
    setNotice(`Downloading “${doc.title}”.`);
  };

  const toggleSaved = (doc: LibraryFile) => {
    data.toggleSaved(doc.id);
    setNotice(doc.saved ? `Removed “${doc.title}” from My library.` : `Saved “${doc.title}” to My library.`);
  };

  const removeDocument = (doc: LibraryFile) => {
    data.deleteDocument(doc.id);
    setNotice(`“${doc.title}” moved to Recently removed. You can restore it.`);
  };

  const restoreDocument = (doc: LibraryFile) => {
    data.restoreDocument(doc.id);
    setNotice(`“${doc.title}” restored to My library.`);
  };

  const kindChips: Array<{ key: KindFilter; label: string }> = [
    { key: "all", label: "All" },
    { key: "pdf", label: "PDFs" },
    { key: "note", label: "Notes" },
    { key: "slide", label: "Slides" },
    { key: "doc", label: "Docs" },
    { key: "image", label: "Images" },
  ];

  const renderRow = (doc: LibraryFile, options?: { removed?: boolean }) => {
    const typeClass = fileClass(doc.type);
    const isMine = doc.ownerId === "me";
    return (
      <div
        className="doc-row lib-doc-row"
        key={doc.id}
        onClick={() => (options?.removed ? undefined : openDocument(doc.id))}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          if (options?.removed) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openDocument(doc.id);
          }
        }}
        role={options?.removed ? undefined : "link"}
        tabIndex={options?.removed ? undefined : 0}
      >
        <div className={`doc-row-icon ${typeClass}`}>{fileIcon(doc.type)}</div>
        <div>
          <div className="doc-row-title">{doc.title}</div>
          <div className="doc-row-meta">
            <span className={`chip ${typeClass}`}>{fileTypeLabel(doc.type)}</span>
            <span className="sep" />
            <span>{doc.subject}</span>
            <span className="sep" />
            <span>{doc.pages ? `${doc.pages} pages` : doc.size || "Class resource"}</span>
            {doc.saved && !isMine ? <><span className="sep" /><span className="lib-saved-mark">Saved</span></> : null}
          </div>
        </div>
        <span className="doc-row-subject">{doc.subject}</span>
        <span className="doc-row-uploader">
          <span className="mini">{doc.uploader.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
          {isMine ? "You" : doc.uploader}
        </span>
        <span className="doc-row-date">
          <b>{doc.updated}</b>
          {formatRelativeTime(doc.createdAt)}
        </span>
        <span className="lib-row-actions">
          {options?.removed ? (
            <button className="lib-action" onClick={(event) => { event.stopPropagation(); restoreDocument(doc); }} title="Restore file" type="button">↺</button>
          ) : (
            <>
              <button className="lib-action" onClick={(event) => { event.stopPropagation(); void downloadDocument(doc); }} title="Download file" type="button">↓</button>
              <button
                aria-pressed={!!doc.saved}
                className={`lib-action${doc.saved ? " active" : ""}`}
                onClick={(event) => { event.stopPropagation(); toggleSaved(doc); }}
                title={doc.saved ? "Remove from My library" : "Save to My library"}
                type="button"
              >
                {doc.saved ? "★" : "☆"}
              </button>
              {isMine ? (
                <button className="lib-action danger" onClick={(event) => { event.stopPropagation(); removeDocument(doc); }} title="Move to Recently removed" type="button">⌫</button>
              ) : null}
            </>
          )}
        </span>
      </div>
    );
  };

  const renderSection = (title: string, subtitle: string, docs: LibraryFile[], empty: string) => (
    <section className="lib-section">
      <div className="lib-section-head">
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        <span>{docs.length}</span>
      </div>
      <div className="subject lib-subject-card">
        <div className="subject-body">{docs.length ? docs.map((doc) => renderRow(doc)) : <div className="lib-empty">{empty}</div>}</div>
      </div>
    </section>
  );

  return (
    <div className="active view" data-react-view="true" id="view-library">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
            {"Library"}
          </div>
          <h1>{"Library"}</h1>
          <div className="meta">
            <span><b>{data.activeDocuments.length}</b> documents</span>
            <span className="sep" />
            <span>{subjects.length} subjects</span>
            <span className="sep" />
            <span><b>{data.myDocuments.length}</b> in My library</span>
          </div>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" data-action="upload" type="button">
            <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            {"Share a file"}
          </button>
        </div>
      </header>
      <p className="subtitle">All your class resources, plus a personal shelf for the files you upload and save.</p>

      <div className="lib-tabs" role="tablist" aria-label="Library sections">
        <button
          aria-selected={tab === "class"}
          className={`lib-tab${tab === "class" ? " active" : ""}`}
          onClick={() => setTab("class")}
          role="tab"
          type="button"
        >
          Class library
          <span>{data.activeDocuments.length}</span>
        </button>
        <button
          aria-selected={tab === "mine"}
          className={`lib-tab${tab === "mine" ? " active" : ""}`}
          onClick={() => setTab("mine")}
          role="tab"
          type="button"
        >
          My library
          <span>{data.myDocuments.length + data.savedDocuments.length}</span>
        </button>
      </div>

      <div className="toolbar lib-toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
          </span>
          <input
            aria-label="Search library"
            data-react-filter="true"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search documents, subjects, or uploaders…"
            type="text"
            value={query}
          />
        </div>
        <div className="filters lib-kind-filters">
          {kindChips.map((chip) => (
            <button
              className={`filter${kind === chip.key ? " active" : ""}`}
              key={chip.key}
              onClick={() => setKind(chip.key)}
              type="button"
            >
              <span className="pip" />
              {chip.label}
            </button>
          ))}
        </div>
        <label className="lib-sort">
          <span>Sort</span>
          <select aria-label="Sort library" onChange={(event) => setSort(event.target.value as SortMode)} value={sort}>
            <option value="recent">Recently added</option>
            <option value="name">Name (A–Z)</option>
            <option value="subject">Subject</option>
          </select>
        </label>
      </div>

      {notice ? (
        <div className="lib-notice" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss" onClick={() => setNotice("")} type="button">×</button>
        </div>
      ) : null}

      {tab === "class" ? (
        <div className="lib-class-groups">
          {grouped.length === 0 ? (
            <div className="lib-empty-state">
              <strong>No files match that search.</strong>
              <span>Try a different title, subject, or file type.</span>
            </div>
          ) : grouped.map(([subject, docs]) => {
            const isCollapsed = collapsed[subject] ?? false;
            return (
              <div className={`subject${isCollapsed ? " collapsed" : ""}`} data-subject={subject} key={subject}>
                <button
                  aria-expanded={!isCollapsed}
                  className="subject-head"
                  data-react-toggle="true"
                  onClick={() => setCollapsed((prev) => ({ ...prev, [subject]: !isCollapsed }))}
                  type="button"
                >
                  <span className="subject-chevron">
                    <svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" /></svg>
                  </span>
                  <span className="subject-name">{subject}</span>
                  <span className="subject-count">{docs.length} documents</span>
                </button>
                <div className="subject-body">{docs.map((doc) => renderRow(doc))}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="my-library">
          <div className="lib-summary">
            <div className="lib-stat">
              <span className="lib-stat-ico">↥</span>
              <div><strong>{data.myDocuments.length}</strong><span>My files</span></div>
            </div>
            <div className="lib-stat">
              <span className="lib-stat-ico">★</span>
              <div><strong>{data.savedDocuments.length}</strong><span>Saved for later</span></div>
            </div>
            <div className="lib-stat">
              <span className="lib-stat-ico">▤</span>
              <div><strong>{formatBytes(data.storageUsedBytes)}</strong><span>Stored on this device</span></div>
            </div>
            <div className="lib-stat">
              <span className="lib-stat-ico">◎</span>
              <div><strong>{data.earnedBadges.length}</strong><span>Badges earned</span></div>
            </div>
          </div>

          <div className="lib-storage">
            <div className="lib-storage-head">
              <span>My storage</span>
              <b>{formatBytes(data.storageUsedBytes)} of {formatBytes(CLASS_STORAGE_BYTES)}</b>
            </div>
            <div className="lib-meter"><span style={{ width: `${Math.max(1, Math.min(100, (data.storageUsedBytes / CLASS_STORAGE_BYTES) * 100))}%` }} /></div>
            <small>Files stay on this device in this frontend build. A backend is needed for cross-device sharing.</small>
          </div>

          <div className="lib-badge-strip">
            <div className="lib-badge-strip-head">
              <div><h3>Recognition</h3><p>Badges are earned through quality help, not message counts.</p></div>
              <a href="/members">View class badges</a>
            </div>
            <div className="lib-badge-list">
              {data.earnedBadges.length ? data.earnedBadges.map((badge) => (
                <BadgePill badge={badge} key={badge.key} progress={data.badgeProgress[badge.key]} />
              )) : <span className="lib-muted">No badges yet. A helpful answer is the fastest first step.</span>}
              {data.badgeDefinitions.filter((badge) => !data.badgeProgress[badge.key]?.earned).slice(0, 2).map((badge) => (
                <BadgePill badge={badge} key={badge.key} progress={data.badgeProgress[badge.key]} />
              ))}
            </div>
            <div className="lib-next-badge">
              {(() => {
                const next = data.badgeDefinitions.find((badge) => !data.badgeProgress[badge.key]?.earned);
                if (!next) return null;
                const progress = data.badgeProgress[next.key];
                const linked = badgeByKey(next.key);
                return (
                  <span>
                    Next up: <b>{linked?.name}</b> · {Math.min(progress?.current || 0, progress?.target || next.target)} of {progress?.target || next.target}
                  </span>
                );
              })()}
            </div>
          </div>

          {renderSection("My files", "Files you uploaded or own.", myDocs, "You have not uploaded a file yet. Use Share a file to start your shelf.")}
          {renderSection("Saved for later", "Class resources you bookmarked.", savedDocs, "Save a class file with the star action and it will appear here.")}

          <section className="lib-section">
            <div className="lib-section-head">
              <div><h3>Recently removed</h3><p>Deleted files stay recoverable in this browser.</p></div>
              <span>{removedDocs.length}</span>
            </div>
            <div className="subject lib-subject-card">
              <div className="subject-body">
                {removedDocs.length ? removedDocs.map((doc) => renderRow(doc, { removed: true })) : <div className="lib-empty">Nothing in the bin. Good.</div>}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
