"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import seedDocuments from "@/lib/documents.json";

type Doc = { id: string; title: string; subject: string; type: string; uploader: string; updated: string; description?: string; size?: string };
type Note = { id: string; text: string; createdAt: string; page?: number };

export function DocumentViewer() {
  const params = useParams<{ documentId: string }>();
  const router = useRouter();
  const id = params.documentId;
  const [uploadedDocs, setUploadedDocs] = useState<Doc[]>([]);
  const [comments, setComments] = useState<Note[]>([]);
  const [annotations, setAnnotations] = useState<Note[]>([]);
  const [commentText, setCommentText] = useState("");
  const [annotationText, setAnnotationText] = useState("");
  const [annotationPage, setAnnotationPage] = useState("1");
  const [important, setImportant] = useState(false);
  const [showDeadlineForm, setShowDeadlineForm] = useState(false);
  const [deadlineTitle, setDeadlineTitle] = useState("");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineTime, setDeadlineTime] = useState("23:59");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    try {
      setUploadedDocs(JSON.parse(localStorage.getItem("dropzone.uploadedDocuments") || "[]") as Doc[]);
      const saved = JSON.parse(localStorage.getItem(`dropzone.document.${id}`) || "{}") as { comments?: Note[]; annotations?: Note[]; important?: boolean };
      setComments(saved.comments || []);
      setAnnotations(saved.annotations || []);
      setImportant(!!saved.important);
    } catch {
      setUploadedDocs([]);
    }
  }, [id]);

  const document = useMemo(() => {
    const all = [...(seedDocuments as Doc[]), ...uploadedDocs];
    return all.find((item) => item.id === id) || {
      id, title: id.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" "),
      subject: "Class resource", type: "pdf", uploader: "Class member", updated: "Recently", description: "Shared class document",
    };
  }, [id, uploadedDocs]);

  const persist = (next: { comments?: Note[]; annotations?: Note[]; important?: boolean }) => {
    const current = { comments, annotations, important, ...next };
    try { localStorage.setItem(`dropzone.document.${id}`, JSON.stringify(current)); } catch { /* local persistence is optional */ }
  };

  const addComment = (event: FormEvent) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    const next = [{ id: String(Date.now()), text: commentText.trim(), createdAt: new Date().toLocaleString() }, ...comments];
    setComments(next); persist({ comments: next }); setCommentText(""); setFeedback("Comment saved in this browser.");
    recordViewerActivity({ title: `New comment on ${document.title}`, detail: document.subject, type: "comment", documentId: id });
  };

  const addAnnotation = (event: FormEvent) => {
    event.preventDefault();
    if (!annotationText.trim()) return;
    const page = Math.max(1, Number(annotationPage) || 1);
    const next = [{ id: String(Date.now()), text: annotationText.trim(), createdAt: new Date().toLocaleString(), page }, ...annotations];
    setAnnotations(next); persist({ annotations: next }); setAnnotationText(""); setFeedback(`Annotation saved for page ${page}.`);
    recordViewerActivity({ title: `Annotation added to ${document.title}`, detail: `${document.subject} · Page ${page}`, type: "annotation", documentId: id });
  };

  const toggleImportant = () => {
    const next = !important; setImportant(next); persist({ important: next });
    setFeedback(next ? "Marked important in this browser." : "Important marking removed.");
    if (next) recordViewerActivity({ title: `${document.title} marked important`, detail: document.subject, type: "important", documentId: id });
  };

  const saveDeadline = (event: FormEvent) => {
    event.preventDefault();
    if (!deadlineTitle.trim() || !deadlineDate) return;
    const saved = JSON.parse(localStorage.getItem("dropzone.deadlines") || "[]") as Array<{ title: string; subject: string; date: string; time: string; documentId?: string }>;
    saved.unshift({ title: deadlineTitle.trim(), subject: document.subject, date: deadlineDate, time: deadlineTime, documentId: id });
    localStorage.setItem("dropzone.deadlines", JSON.stringify(saved));
    recordViewerActivity({ title: `Deadline added: ${deadlineTitle.trim()}`, detail: `${document.subject} · ${deadlineDate} at ${deadlineTime}`, type: "deadline", documentId: id });
    setShowDeadlineForm(false); setDeadlineTitle(""); setFeedback("Deadline saved locally and linked to this document.");
  };

  return (
    <div className="viewer-page">
      <div className="viewer-topline">
        <button className="viewer-back" onClick={() => router.back()}>← <span>Back</span></button>
        <span className="viewer-breadcrumb">Library <span> / </span> {document.subject}</span>
      </div>
      <header className="page-head viewer-header">
        <div>
          <div className="eyebrow"><span className="spark" />DOCUMENT</div>
          <h1>{document.title}</h1>
          <div className="meta"><span><b>{document.subject}</b></span><span className="sep" /><span>{document.type.toUpperCase()}</span><span className="sep" /><span>Uploaded by <b>{document.uploader}</b></span><span className="sep" /><span>{document.updated}</span></div>
        </div>
        <div className="viewer-actions">
          <button className={`viewer-secondary ${important ? "is-important" : ""}`} onClick={toggleImportant}>{important ? "★ Important" : "☆ Mark important"}</button>
          <button className="btn btn-primary" onClick={() => setShowDeadlineForm((value) => !value)}>＋ Add deadline</button>
        </div>
      </header>

      {feedback && <div className="viewer-feedback" role="status">{feedback}<button onClick={() => setFeedback("")}>×</button></div>}
      {showDeadlineForm && (
        <form className="viewer-deadline-form" onSubmit={saveDeadline}>
          <strong>Add a deadline linked to this document</strong>
          <div className="dz-two-fields"><label>Title<input value={deadlineTitle} onChange={(e) => setDeadlineTitle(e.target.value)} placeholder="e.g. Complete this assignment" required /></label><label>Due date<input type="date" value={deadlineDate} onChange={(e) => setDeadlineDate(e.target.value)} required /></label><label>Time<input type="time" value={deadlineTime} onChange={(e) => setDeadlineTime(e.target.value)} /></label></div>
          <div className="viewer-actions"><button type="button" className="viewer-secondary" onClick={() => setShowDeadlineForm(false)}>Cancel</button><button type="submit" className="dz-btn dz-btn-primary">Save deadline</button></div>
        </form>
      )}

      <div className="viewer-layout">
        <section className="viewer-document card">
          <div className="viewer-document-toolbar"><span>{document.title}</span><span>Preview · Demo</span></div>
          <div className="paper-preview">
            <div className="paper-topline">{document.subject.toUpperCase()} · CLASS RESOURCE</div>
            <h2>{document.title}</h2>
            <p className="paper-subtitle">Shared by {document.uploader}</p>
            <div className="paper-rule" />
            <div className="paper-section-title">Document preview</div>
            <p>This is a preview surface for the Dropzone frontend prototype. The original HTML contains document metadata but does not include the underlying file.</p>
            <div className="paper-lines"><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="paper-highlight"><strong>Class note</strong><span>Annotations and important markings will be attached to the relevant document page when real file storage and a PDF viewer are connected.</span></div>
            <div className="paper-lines short"><i /><i /><i /><i /></div>
            <div className="paper-page-number">1</div>
          </div>
          <div className="viewer-document-note">Actual PDF rendering and persistent file access require the storage/backend integration.</div>
        </section>

        <aside className="viewer-side">
          <section className="card viewer-panel">
            <div className="viewer-panel-head"><h3>Comments</h3><span>{comments.length}</span></div>
            <form onSubmit={addComment} className="viewer-compose"><textarea value={commentText} onChange={(e) => setCommentText(e.target.value)} placeholder="Add a class comment…" rows={3} /><button className="dz-btn dz-btn-primary" type="submit" disabled={!commentText.trim()}>Post comment</button></form>
            <div className="viewer-notes-list">{comments.length ? comments.map((note) => <article className="viewer-note" key={note.id}><div className="viewer-note-avatar">AR</div><div><strong>Alex Rivera</strong><time>{note.createdAt}</time><p>{note.text}</p></div></article>) : <p className="dz-muted">No comments yet. Start the discussion around this resource.</p>}</div>
          </section>
          <section className="card viewer-panel">
            <div className="viewer-panel-head"><h3>Annotations</h3><span>{annotations.length}</span></div>
            <form onSubmit={addAnnotation} className="viewer-compose"><label className="viewer-page-field">Page number<input type="number" min="1" value={annotationPage} onChange={(e) => setAnnotationPage(e.target.value)} /></label><textarea value={annotationText} onChange={(e) => setAnnotationText(e.target.value)} placeholder="Save a note or highlight context…" rows={3} /><button className="dz-btn dz-btn-primary" type="submit" disabled={!annotationText.trim()}>Save annotation</button></form>
            <div className="viewer-notes-list">{annotations.length ? annotations.map((note) => <article className="viewer-note annotation" key={note.id}><div className="viewer-note-avatar">AR</div><div><strong>Alex Rivera · Page {note.page || 1}</strong><time>{note.createdAt}</time><p>{note.text}</p></div></article>) : <p className="dz-muted">No annotations saved for this document.</p>}</div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function recordViewerActivity(input: { title: string; detail: string; type: "comment" | "annotation" | "important" | "deadline"; documentId: string }) {
  try {
    const current = JSON.parse(localStorage.getItem("dropzone.activity") || "[]") as Array<{ id: string; title: string; detail: string; type: string; time: string; person: string; documentId?: string }>;
    current.unshift({ ...input, id: String(Date.now()), time: "Just now", person: "Alex Rivera" });
    localStorage.setItem("dropzone.activity", JSON.stringify(current));
  } catch { /* local demo activity is optional */ }
}
