"use client";

import type { FormEvent, JSX } from "react";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { downloadBlob, getFileBlob } from "@/lib/file-store";
import { fileTypeLabel, formatBytes, formatRelativeTime, type Comment } from "@/lib/workspace";

type Note = { id: string; text: string; createdAt: string; page?: number };
type SideTab = "discussion" | "notes";

function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
}

export function DocumentViewer(): JSX.Element {
  const params = useParams<{ documentId: string }>();
  const router = useRouter();
  const data = useWorkspaceData();
  const id = params.documentId;

  const document = useMemo(
    () => data.documents.find((item) => item.id === id),
    [data.documents, id],
  );

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<"image" | "pdf" | "text" | "other" | null>(null);
  const [previewText, setPreviewText] = useState("");
  const [blobReady, setBlobReady] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentPage, setCommentPage] = useState("1");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [tab, setTab] = useState<SideTab>("discussion");
  const [annotations, setAnnotations] = useState<Note[]>([]);
  const [annotationText, setAnnotationText] = useState("");
  const [annotationPage, setAnnotationPage] = useState("1");
  const [showDeadlineForm, setShowDeadlineForm] = useState(false);
  const [deadlineTitle, setDeadlineTitle] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineTime, setDeadlineTime] = useState("23:59");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setPreviewUrl(null);
    setPreviewKind(null);
    setPreviewText("");
    setBlobReady(false);

    (async () => {
      const blob = await getFileBlob(id);
      if (!active) return;
      setBlobReady(true);
      if (!blob) return;
      const type = blob.type || "";
      const name = (document?.fileName || "").toLowerCase();
      if (type.startsWith("image/")) {
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
        setPreviewKind("image");
      } else if (type === "application/pdf" || name.endsWith(".pdf")) {
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
        setPreviewKind("pdf");
      } else if (type.startsWith("text/") || /\.(txt|md|csv)$/.test(name)) {
        const text = await blob.text();
        if (!active) return;
        setPreviewText(text.slice(0, 20000));
        setPreviewKind("text");
      } else {
        setPreviewKind("other");
      }
    })();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, document?.fileName]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`dropzone.document.${id}`) || "{}") as { annotations?: Note[] };
      setAnnotations(saved.annotations || []);
    } catch {
      setAnnotations([]);
    }
  }, [id]);

  const persistAnnotations = (next: Note[]) => {
    setAnnotations(next);
    try {
      const current = JSON.parse(localStorage.getItem(`dropzone.document.${id}`) || "{}") as Record<string, unknown>;
      localStorage.setItem(`dropzone.document.${id}`, JSON.stringify({ ...current, annotations: next }));
    } catch {
      /* local note persistence is optional */
    }
  };

  if (!document) {
    return (
      <div className="viewer-page">
        <div className="viewer-topline">
          <button className="viewer-back" onClick={() => router.push("/library")} type="button">← <span>Library</span></button>
        </div>
        <div className="card viewer-missing">
          <strong>This document is not available.</strong>
          <p>It may have been removed, or the link belongs to another class. Open the Library to find the current copy.</p>
          <button className="btn btn-primary" onClick={() => router.push("/library")} type="button">Open Library</button>
        </div>
      </div>
    );
  }

  const comments = data.comments.filter((comment) => comment.documentId === id);
  const roots = comments
    .filter((comment) => !comment.parentId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const repliesFor = (commentId: string) => comments
    .filter((comment) => comment.parentId === commentId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const resolvedCount = roots.filter((comment) => comment.resolved).length;
  const isImportant = data.isImportant(document.id) || !!document.important;

  const addComment = (event: FormEvent) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    const page = Math.max(1, Number(commentPage) || 1);
    data.addComment({ documentId: id, body: commentText, page });
    setCommentText("");
    setFeedback("Posted to this document's discussion.");
  };

  const addReply = (event: FormEvent, parentId: string) => {
    event.preventDefault();
    if (!replyText.trim()) return;
    data.addComment({ documentId: id, body: replyText, parentId, page: undefined });
    setReplyText("");
    setReplyTo(null);
  };

  const addAnnotation = (event: FormEvent) => {
    event.preventDefault();
    if (!annotationText.trim()) return;
    const page = Math.max(1, Number(annotationPage) || 1);
    const next: Note[] = [
      { id: String(Date.now()), text: annotationText.trim(), createdAt: new Date().toLocaleString(), page },
      ...annotations,
    ];
    persistAnnotations(next);
    setAnnotationText("");
    setFeedback(`Page note saved for page ${page} on this device.`);
  };

  const toggleImportant = () => {
    data.toggleImportant(document.id);
    setFeedback(isImportant ? "Important marking removed." : "Marked important for you.");
  };

  const toggleSaved = () => {
    data.toggleSaved(document.id);
    setFeedback(document.saved ? "Removed from My library." : "Saved to My library.");
  };

  const download = async () => {
    const blob = await getFileBlob(document.id);
    if (!blob) {
      setFeedback("This is a sample record without a stored binary. Upload a file to preview and download it.");
      return;
    }
    downloadBlob(blob, document.fileName || document.title);
    setFeedback(`Downloading “${document.title}”.`);
  };

  const saveDeadline = (event: FormEvent) => {
    event.preventDefault();
    if (!deadlineTitle.trim() || !deadlineDate) return;
    data.addDeadline({ title: deadlineTitle.trim(), subject: document.subject, date: deadlineDate, time: deadlineTime, documentId: id });
    data.recordActivity({ title: `Deadline added: ${deadlineTitle.trim()}`, detail: `${document.subject} · ${deadlineDate} at ${deadlineTime}`, type: "deadline", documentId: id });
    setShowDeadlineForm(false);
    setDeadlineTitle("");
    setFeedback("Deadline saved and linked to this document.");
  };

  return (
    <div className="viewer-page">
      <div className="viewer-topline">
        <button className="viewer-back" onClick={() => router.back()} type="button">← <span>Back</span></button>
        <span className="viewer-breadcrumb">Library <span> / </span> {document.subject}</span>
      </div>

      <header className="page-head viewer-header">
        <div>
          <div className="eyebrow"><span className="spark" />Document</div>
          <h1>{document.title}</h1>
          <div className="meta">
            <span><b>{document.subject}</b></span>
            <span className="sep" />
            <span>{fileTypeLabel(document.type)}</span>
            <span className="sep" />
            <span>Shared by <b>{document.ownerId === "me" ? "you" : document.uploader}</b></span>
            <span className="sep" />
            <span>{document.updated}</span>
            {document.size ? <><span className="sep" /><span>{document.size}</span></> : null}
          </div>
        </div>
        <div className="viewer-actions">
          <button className={`viewer-secondary ${isImportant ? "is-important" : ""}`} onClick={toggleImportant} type="button">
            {isImportant ? "★ Important" : "☆ Mark important"}
          </button>
          <button className={`viewer-secondary ${document.saved ? "is-saved" : ""}`} onClick={toggleSaved} type="button">
            {document.saved ? "★ Saved" : "☆ Save"}
          </button>
          <button className="viewer-secondary" onClick={() => void download()} type="button">↓ Download</button>
          <button className="btn btn-primary" onClick={() => setShowDeadlineForm((value) => !value)} type="button">＋ Add deadline</button>
        </div>
      </header>

      {feedback ? <div className="viewer-feedback" role="status"><span>{feedback}</span><button aria-label="Dismiss" onClick={() => setFeedback("")} type="button">×</button></div> : null}

      {showDeadlineForm ? (
        <form className="viewer-deadline-form" onSubmit={saveDeadline}>
          <strong>Add a deadline linked to this document</strong>
          <div className="dz-two-fields">
            <label>Title<input onChange={(event) => setDeadlineTitle(event.target.value)} placeholder="e.g. Complete this assignment" required value={deadlineTitle} /></label>
            <label>Due date<input onChange={(event) => setDeadlineDate(event.target.value)} required type="date" value={deadlineDate} /></label>
            <label>Time<input onChange={(event) => setDeadlineTime(event.target.value)} type="time" value={deadlineTime} /></label>
          </div>
          <div className="viewer-actions">
            <button className="viewer-secondary" onClick={() => setShowDeadlineForm(false)} type="button">Cancel</button>
            <button className="dz-btn dz-btn-primary" type="submit">Save deadline</button>
          </div>
        </form>
      ) : null}

      <div className="viewer-layout">
        <section className="viewer-document card">
          <div className="viewer-document-toolbar">
            <span>{document.fileName || document.title}</span>
            <span>{blobReady && previewKind ? "Stored on this device" : "Sample record"}</span>
          </div>

          {previewKind === "image" && previewUrl ? (
            <div className="doc-preview doc-preview-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt={document.title} src={previewUrl} />
            </div>
          ) : previewKind === "pdf" && previewUrl ? (
            <div className="doc-preview doc-preview-pdf">
              <iframe src={previewUrl} title={document.title} />
            </div>
          ) : previewKind === "text" ? (
            <pre className="doc-preview doc-preview-text">{previewText}</pre>
          ) : previewKind === "other" ? (
            <div className="doc-preview doc-preview-other">
              <span className="doc-preview-other-ico">▤</span>
              <strong>Preview is not available for this file type.</strong>
              <p>The file is stored on this device. Use Download to open it in the right app.</p>
              <button className="btn btn-primary" onClick={() => void download()} type="button">Download file</button>
            </div>
          ) : (
            <div className="paper-preview">
              <div className="paper-topline">{document.subject.toUpperCase()} · CLASS RESOURCE</div>
              <h2>{document.title}</h2>
              <p className="paper-subtitle">Shared by {document.uploader}</p>
              <div className="paper-rule" />
              <div className="paper-section-title">Document preview</div>
              <p>This class record has metadata but no stored file binary in this frontend build. Upload a file from the Library to get a real preview and download.</p>
              <div className="paper-lines"><i /><i /><i /><i /><i /><i /><i /><i /></div>
              <div className="paper-highlight">
                <strong>Discussion stays with the file</strong>
                <span>Comments, replies and page notes live inside this document. There is no separate class chat to keep up with.</span>
              </div>
              <div className="paper-lines short"><i /><i /><i /><i /></div>
              <div className="paper-page-number">1</div>
            </div>
          )}

          <div className="viewer-document-note">
            {previewKind ? "Files and notes are stored locally in this browser. Cross-device access needs the backend phase." : "Actual PDF rendering and persistent file access require the storage/backend integration."}
          </div>
        </section>

        <aside className="viewer-side">
          <section className="card viewer-panel">
            <div className="viewer-panel-tabs" role="tablist" aria-label="Document activity">
              <button
                aria-selected={tab === "discussion"}
                className={`viewer-tab${tab === "discussion" ? " active" : ""}`}
                onClick={() => setTab("discussion")}
                role="tab"
                type="button"
              >
                Discussion <span>{comments.length}</span>
              </button>
              <button
                aria-selected={tab === "notes"}
                className={`viewer-tab${tab === "notes" ? " active" : ""}`}
                onClick={() => setTab("notes")}
                role="tab"
                type="button"
              >
                Page notes <span>{annotations.length}</span>
              </button>
            </div>

            {tab === "discussion" ? (
              <>
                <div className="viewer-panel-head">
                  <div>
                    <h3>Class discussion</h3>
                    <p>One thread per document. Ask here instead of a separate chat.</p>
                  </div>
                  {resolvedCount ? <span className="viewer-resolved-count">{resolvedCount} resolved</span> : null}
                </div>

                <form className="viewer-compose" onSubmit={addComment}>
                  <div className="viewer-compose-row">
                    <span className="viewer-avatar">{data.currentUserMark}</span>
                    <textarea
                      aria-label="Add to the document discussion"
                      onChange={(event) => setCommentText(event.target.value)}
                      placeholder="Ask the class a question about this file…"
                      rows={3}
                      value={commentText}
                    />
                  </div>
                  <div className="viewer-compose-foot">
                    <label className="viewer-page-field">
                      Page
                      <input aria-label="Page number" min="1" onChange={(event) => setCommentPage(event.target.value)} type="number" value={commentPage} />
                    </label>
                    <button className="dz-btn dz-btn-primary" disabled={!commentText.trim()} type="submit">Post</button>
                  </div>
                </form>

                <div className="viewer-notes-list">
                  {roots.length === 0 ? (
                    <div className="viewer-empty">
                      <strong>No comments yet.</strong>
                      <p>Start the discussion around this resource. A good first question makes it easier for everyone else to reply.</p>
                    </div>
                  ) : roots.map((comment) => (
                    <CommentThread
                      comment={comment}
                      currentUserName={data.currentUserName}
                      key={comment.id}
                      onHelpful={() => data.markHelpful(comment.id)}
                      onReact={() => data.toggleReaction(comment.id, "👍")}
                      onResolve={() => data.resolveThread(comment.id)}
                      replies={repliesFor(comment.id)}
                      replyOpen={replyTo === comment.id}
                      replyText={replyText}
                      onReplyText={setReplyText}
                      onToggleReply={() => {
                        setReplyTo(replyTo === comment.id ? null : comment.id);
                        setReplyText("");
                      }}
                      onSubmitReply={(event) => addReply(event, comment.id)}
                      onReplyHelpful={(replyId) => data.markHelpful(replyId)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="viewer-panel-head">
                  <div>
                    <h3>Page notes</h3>
                    <p>Private notes attached to a page. Only you see these in this browser.</p>
                  </div>
                </div>
                <form className="viewer-compose" onSubmit={addAnnotation}>
                  <label className="viewer-page-field">
                    Page
                    <input aria-label="Page number for note" min="1" onChange={(event) => setAnnotationPage(event.target.value)} type="number" value={annotationPage} />
                  </label>
                  <textarea
                    aria-label="Add a page note"
                    onChange={(event) => setAnnotationText(event.target.value)}
                    placeholder="Save a note or highlight context…"
                    rows={3}
                    value={annotationText}
                  />
                  <button className="dz-btn dz-btn-primary" disabled={!annotationText.trim()} type="submit">Save note</button>
                </form>
                <div className="viewer-notes-list">
                  {annotations.length === 0 ? (
                    <p className="dz-muted">No page notes saved for this document.</p>
                  ) : annotations.map((note) => (
                    <article className="viewer-note annotation" key={note.id}>
                      <div className="viewer-note-avatar">{data.currentUserMark}</div>
                      <div>
                        <strong>You · Page {note.page || 1}</strong>
                        <time>{note.createdAt}</time>
                        <p>{note.text}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="card viewer-panel viewer-linked">
            <div className="viewer-panel-head">
              <h3>Class context</h3>
              <span>{comments.length + annotations.length}</span>
            </div>
            <div className="viewer-linked-row">
              <span>Subject</span>
              <b>{document.subject}</b>
            </div>
            <div className="viewer-linked-row">
              <span>Shared</span>
              <b>{formatRelativeTime(document.createdAt)}</b>
            </div>
            <div className="viewer-linked-row">
              <span>Size</span>
              <b>{document.sizeBytes ? formatBytes(document.sizeBytes) : "Metadata only"}</b>
            </div>
            <div className="viewer-linked-row">
              <span>Replies</span>
              <b>{comments.filter((comment) => comment.parentId).length}</b>
            </div>
            <button className="viewer-secondary viewer-linked-button" onClick={() => void download()} type="button">Download file</button>
          </section>
        </aside>
      </div>
    </div>
  );
}

function CommentThread({
  comment,
  replies,
  currentUserName,
  replyOpen,
  replyText,
  onToggleReply,
  onReplyText,
  onSubmitReply,
  onHelpful,
  onReact,
  onResolve,
  onReplyHelpful,
}: {
  comment: Comment;
  replies: Comment[];
  currentUserName: string;
  replyOpen: boolean;
  replyText: string;
  onToggleReply: () => void;
  onReplyText: (value: string) => void;
  onSubmitReply: (event: FormEvent) => void;
  onHelpful: () => void;
  onReact: () => void;
  onResolve: () => void;
  onReplyHelpful: (id: string) => void;
}): JSX.Element {
  const mine = comment.author === currentUserName;
  const helpfulBy = comment.helpfulBy || [];
  const liked = helpfulBy.includes(currentUserName);
  return (
    <article className={`viewer-thread${comment.resolved ? " resolved" : ""}`}>
      <div className="viewer-note">
        <div className="viewer-note-avatar">{initials(comment.author)}</div>
        <div className="viewer-note-copy">
          <div className="viewer-note-top">
            <strong>{mine ? "You" : comment.author}</strong>
            <time>{formatRelativeTime(comment.createdAt)}</time>
            {comment.page ? <span className="viewer-page-badge">Page {comment.page}</span> : null}
            {comment.resolved ? <span className="viewer-resolved">Resolved</span> : null}
          </div>
          <p>{comment.body}</p>
          <div className="viewer-note-actions">
            <button className={`viewer-mini${liked ? " active" : ""}`} disabled={mine} onClick={onHelpful} type="button">
              ✓ Helpful {comment.helpful || 0}
            </button>
            <button className="viewer-mini" onClick={onReact} type="button">👍 {comment.reactions?.length || 0}</button>
            <button className="viewer-mini" onClick={onToggleReply} type="button">Reply</button>
            {comment.parentId ? null : (
              <button className="viewer-mini" onClick={onResolve} type="button">{comment.resolved ? "Reopen" : "Resolve"}</button>
            )}
          </div>
        </div>
      </div>

      {replies.length ? (
        <div className="viewer-replies">
          {replies.map((reply) => {
            const replyLiked = (reply.helpfulBy || []).includes(currentUserName);
            return (
              <div className="viewer-note viewer-reply" key={reply.id}>
                <div className="viewer-note-avatar">{initials(reply.author)}</div>
                <div className="viewer-note-copy">
                  <div className="viewer-note-top">
                    <strong>{reply.author === currentUserName ? "You" : reply.author}</strong>
                    <time>{formatRelativeTime(reply.createdAt)}</time>
                  </div>
                  <p>{reply.body}</p>
                  <div className="viewer-note-actions">
                    <button className={`viewer-mini${replyLiked ? " active" : ""}`} disabled={reply.author === currentUserName} onClick={() => onReplyHelpful(reply.id)} type="button">
                      ✓ Helpful {reply.helpful || 0}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {replyOpen ? (
        <form className="viewer-reply-form" onSubmit={onSubmitReply}>
          <span className="viewer-avatar">{initials(currentUserName)}</span>
          <input
            aria-label="Reply to this thread"
            autoFocus
            onChange={(event) => onReplyText(event.target.value)}
            placeholder={`Reply to ${comment.author.split(/\s+/)[0]}…`}
            type="text"
            value={replyText}
          />
          <button className="dz-btn dz-btn-primary" disabled={!replyText.trim()} type="submit">Send</button>
        </form>
      ) : null}
    </article>
  );
}
