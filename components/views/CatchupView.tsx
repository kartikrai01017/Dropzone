"use client";

import type { JSX } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { formatRelativeTime, type CatchupItem } from "@/lib/workspace";

type CatchupFilter = "all" | "unread" | "needs" | "deadlines" | "files";

function kindIcon(type: CatchupItem["type"]): string {
  if (type === "deadline") return "▦";
  if (type === "file") return "↥";
  if (type === "recognition") return "★";
  if (type === "mention") return "@";
  return "✎";
}

export function CatchupView({ embedded = false }: { embedded?: boolean }): JSX.Element {
  const data = useWorkspaceData();
  const [filter, setFilter] = useState<CatchupFilter>("all");
  const [undoIds, setUndoIds] = useState<string[]>([]);

  useEffect(() => {
    if (!undoIds.length) return;
    const id = window.setTimeout(() => setUndoIds([]), 8000);
    return () => window.clearTimeout(id);
  }, [undoIds]);

  const unread = data.catchup.filter((item) => !item.read);
  const counts = useMemo(() => ({
    replies: data.catchup.filter((item) => item.type === "mention" || item.type === "reply").length,
    deadlines: data.catchup.filter((item) => item.type === "deadline").length,
    files: data.catchup.filter((item) => item.type === "file").length,
    recognition: data.catchup.filter((item) => item.type === "recognition").length,
  }), [data.catchup]);

  const items = useMemo(() => {
    const filtered = data.catchup.filter((item) => {
      if (filter === "unread") return !item.read;
      if (filter === "needs") return item.priority <= 2;
      if (filter === "deadlines") return item.type === "deadline";
      if (filter === "files") return item.type === "file";
      return true;
    });
    return [...filtered].sort((a, b) => a.priority - b.priority || b.createdAt.localeCompare(a.createdAt));
  }, [data.catchup, filter]);

  const markAll = () => {
    const ids = unread.map((item) => item.id);
    setUndoIds(ids);
    data.markAllCatchupRead();
  };

  const undo = () => {
    undoIds.forEach((id) => data.markCatchupUnread(id));
    setUndoIds([]);
  };

  const filters: Array<{ key: CatchupFilter; label: string }> = [
    { key: "all", label: "Everything" },
    { key: "unread", label: `Unread ${unread.length}` },
    { key: "needs", label: "Needs you" },
    { key: "deadlines", label: "Deadlines" },
    { key: "files", label: "New files" },
  ];

  return (
    <div className={`active view catchup-page${embedded ? " embedded" : ""}`} data-react-view="true" id="view-catchup">
      {embedded ? (
        <div className="overlay-panel-head">
          <div>
            <div className="eyebrow"><span className="spark" />Catch-up</div>
            <h2>What you missed</h2>
            <p>{unread.length ? `${unread.length} item${unread.length === 1 ? "" : "s"} since your last visit` : "You're all caught up."}</p>
          </div>
          <button className="btn btn-primary" disabled={!unread.length} onClick={markAll} type="button">
            Mark all caught up
          </button>
        </div>
      ) : (
        <>
          <header className="page-head">
            <div>
              <div className="eyebrow"><span className="spark" />Catch-up</div>
              <h1>What you missed</h1>
              <div className="meta">
                <span><b>{unread.length}</b> unread</span>
                <span className="sep" />
                <span>since your last visit</span>
              </div>
            </div>
            <div className="head-actions">
              <button className="btn btn-primary" disabled={!unread.length} onClick={markAll} type="button">
                Mark all caught up
              </button>
            </div>
          </header>
          <p className="subtitle">A personal, finite summary. Mentions and deadlines first, then new files and recognition.</p>
        </>
      )}

      {undoIds.length ? (
        <div className="catchup-undo" role="status">
          <span>Marked {undoIds.length} item{undoIds.length === 1 ? "" : "s"} as caught up.</span>
          <button onClick={undo} type="button">Undo</button>
        </div>
      ) : null}

      <div className="catchup-summary catchup-summary-page">
        <span><b>{counts.replies}</b> replies & mentions</span>
        <span><b>{counts.deadlines}</b> deadlines</span>
        <span><b>{counts.files}</b> new files</span>
        <span><b>{counts.recognition}</b> recognition</span>
      </div>

      <div className="toolbar catchup-toolbar">
        <div className="filters">
          {filters.map((item) => (
            <button
              className={`filter${filter === item.key ? " active" : ""}`}
              key={item.key}
              onClick={() => setFilter(item.key)}
              type="button"
            >
              <span className="pip" />
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catchup-layout">
        <div className="card catchup-main-card">
          <div className="card-head">
            <h3>{filter === "all" ? "Everything since your last visit" : "Filtered catch-up"}</h3>
            <span className="hint">{items.length} item{items.length === 1 ? "" : "s"}</span>
          </div>
          {items.length === 0 ? (
            <div className="catchup-empty catchup-empty-large">
              <span className="catchup-empty-mark">✓</span>
              <div>
                <strong>{unread.length ? "Nothing in this filter." : "You're all caught up."}</strong>
                <p>{unread.length ? "Try another filter or open the full class activity feed." : "No mentions, replies or deadlines need you right now."}</p>
                <Link className="link" href="/activity">Browse class activity</Link>
              </div>
            </div>
          ) : (
            <div className="catchup-list catchup-list-page">
              {items.map((item) => (
                <article className={`catchup-row${item.read ? " read" : ""}`} key={item.id}>
                  <span className={`catchup-kind ${item.type}`} aria-hidden="true">{kindIcon(item.type)}</span>
                  <div className="catchup-copy">
                    <div className="catchup-row-top">
                      <strong>{item.title}</strong>
                      <span className={`catchup-reason priority-${item.priority}`}>{item.reason}</span>
                    </div>
                    <p>{item.detail}</p>
                    <small>{formatRelativeTime(item.createdAt)}</small>
                  </div>
                  <div className="catchup-row-actions">
                    {item.documentId ? (
                      <Link
                        className="catchup-open"
                        href={`/documents/${item.documentId}`}
                        onClick={() => {
                          data.markCatchupRead(item.id);
                          if (embedded) window.dispatchEvent(new Event("dropzone:close-overlay"));
                        }}
                      >
                        Open
                      </Link>
                    ) : (
                      <Link
                        className="catchup-open"
                        href="/activity"
                        onClick={() => {
                          data.markCatchupRead(item.id);
                          if (embedded) window.dispatchEvent(new Event("dropzone:close-overlay"));
                        }}
                      >
                        Open
                      </Link>
                    )}
                    <button className="catchup-toggle" onClick={() => (item.read ? data.markCatchupUnread(item.id) : data.markCatchupRead(item.id))} type="button">
                      {item.read ? "Mark unread" : "Mark read"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {!embedded ? (
          <aside className="catchup-side">
          <section className="card catchup-digest">
            <div className="card-head"><h3>Digest</h3><span className="hint">Email fallback</span></div>
            <p>Get a short summary when you have been away. No digest if you already caught up in the app.</p>
            <label className="catchup-field">
              <span>Frequency</span>
              <select
                onChange={(event) => data.setDigest({ ...data.digest, frequency: event.target.value as "daily" | "weekly" | "off" })}
                value={data.digest.frequency}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="off">Off</option>
              </select>
            </label>
            <label className="catchup-check">
              <input
                checked={data.digest.email}
                onChange={(event) => data.setDigest({ ...data.digest, email: event.target.checked })}
                type="checkbox"
              />
              Send to my class email
            </label>
            <small>This is a frontend preference. The digest worker is part of the backend phase.</small>
          </section>

          <section className="card catchup-side-card">
            <div className="card-head"><h3>Priority order</h3><span className="hint">Deterministic</span></div>
            <ol className="catchup-rules">
              <li><b>1</b><span>Mentions and replies to you</span></li>
              <li><b>2</b><span>Deadlines in the next 7 days</span></li>
              <li><b>3</b><span>New files in subjects you use</span></li>
              <li><b>4</b><span>Follow-ups on your work</span></li>
              <li><b>5</b><span>Recognition and general activity</span></li>
            </ol>
          </section>

          <section className="card catchup-side-card">
            <div className="card-head"><h3>Read state</h3><span className="hint">Private</span></div>
            <p className="catchup-muted">Opening an item marks it read. Marking all caught up is undoable for eight seconds. Read state is never shown to classmates.</p>
            <Link className="link" href="/activity">Open class activity →</Link>
          </section>
        </aside>
        ) : null}
      </div>
    </div>
  );
}
