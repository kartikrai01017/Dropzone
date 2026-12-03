"use client";

import type { JSX } from "react";
import Link from "next/link";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { formatRelativeTime } from "@/lib/workspace";

export function CatchupCard(): JSX.Element {
  const data = useWorkspaceData();
  const openCatchup = () => window.dispatchEvent(new Event("dropzone:open-catchup"));
  const unread = [...data.catchup]
    .filter((item) => !item.read)
    .sort((a, b) => a.priority - b.priority || b.createdAt.localeCompare(a.createdAt));
  const items = unread.slice(0, 4);
  const counts = unread.reduce(
    (acc, item) => {
      if (item.type === "mention" || item.type === "reply") acc.replies += 1;
      else if (item.type === "deadline") acc.deadlines += 1;
      else if (item.type === "file") acc.files += 1;
      else acc.other += 1;
      return acc;
    },
    { replies: 0, deadlines: 0, files: 0, other: 0 },
  );

  return (
    <section className="card catchup-card">
      <div className="card-head">
        <div>
          <h3>While you were away</h3>
          <span className="hint">Personal catch-up · since your last visit</span>
        </div>
        <button className="link catchup-open-all" onClick={openCatchup} type="button">See all</button>
      </div>

      {items.length === 0 ? (
        <div className="catchup-empty">
          <span className="catchup-empty-mark">✓</span>
          <div>
            <strong>You&apos;re all caught up.</strong>
            <p>No mentions, replies or deadlines need you right now.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="catchup-summary">
            <span><b>{counts.replies}</b> replies</span>
            <span><b>{counts.deadlines}</b> deadlines</span>
            <span><b>{counts.files}</b> new files</span>
            {counts.other ? <span><b>{counts.other}</b> other</span> : null}
          </div>
          <div className="catchup-list">
            {items.map((item) => (
              <Link
                className="catchup-item"
                href={item.documentId ? `/documents/${item.documentId}` : "/activity"}
                key={item.id}
                onClick={() => data.markCatchupRead(item.id)}
              >
                <span className={`catchup-kind ${item.type}`} aria-hidden="true">
                  {item.type === "deadline" ? "▦" : item.type === "file" ? "↥" : item.type === "recognition" ? "★" : "✎"}
                </span>
                <span className="catchup-copy">
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                  <small>{item.reason} · {formatRelativeTime(item.createdAt)}</small>
                </span>
                <span className="catchup-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="catchup-foot">
        <span>{unread.length ? `${unread.length} item${unread.length === 1 ? "" : "s"} need a look` : "Nothing waiting"}</span>
        <button className="link" onClick={openCatchup} type="button">Open my catch-up</button>
      </div>
    </section>
  );
}
