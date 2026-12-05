"use client";

import type { JSX } from "react";
import Link from "next/link";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { catchupIcon } from "@/components/workspace/catchup-meta";
import { formatRelativeTime } from "@/lib/workspace";

export function CatchupCard(): JSX.Element {
  const data = useWorkspaceData();
  const openCatchup = () => window.dispatchEvent(new Event("dropzone:open-catchup"));

  const total = data.catchup.length;
  const unread = [...data.catchup]
    .filter((item) => !item.read)
    .sort((a, b) => a.priority - b.priority || b.createdAt.localeCompare(a.createdAt));
  const readCount = total - unread.length;
  const percent = total ? Math.round((readCount / total) * 100) : 100;
  const items = unread.slice(0, 3);

  return (
    <section className="card cu-home-card">
      <div className="cu-home-intro">
        <span className="cu-home-kicker">Catch-up</span>
        <h3>While you were away</h3>
        <p>{unread.length ? `${unread.length} waiting since your last visit` : "You're up to date"}</p>
        <div
          aria-label={`${readCount} of ${total} caught up`}
          aria-valuemax={Math.max(total, 1)}
          aria-valuemin={0}
          aria-valuenow={readCount}
          className="cu-home-meter"
          role="progressbar"
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <span className="cu-home-progress-label">{readCount} of {total} caught up</span>
      </div>

      {items.length ? (
        <div className="cu-home-list">
          {items.map((item) => (
            <Link
              className="cu-home-row"
              href={item.documentId ? `/documents/${item.documentId}` : "/activity"}
              key={item.id}
              onClick={() => data.markCatchupRead(item.id)}
            >
              <span aria-hidden="true" className={`cu-icon sm ${item.type}`}>
                {catchupIcon(item.type)}
              </span>
              <span className="cu-home-copy">
                <strong>{item.title}</strong>
                <small>{item.reason} · {formatRelativeTime(item.createdAt)}</small>
              </span>
              <span aria-hidden="true" className="cu-home-dot" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="cu-home-clear">
          <span aria-hidden="true">✓</span>
          <div>
            <strong>You&apos;re all caught up</strong>
            <p>No mentions, replies or deadlines need you right now.</p>
          </div>
        </div>
      )}

      <div className="cu-home-side">
        <span aria-hidden="true" className="cu-home-count">{unread.length}</span>
        <button className="cu-home-cta" onClick={openCatchup} type="button">
          {unread.length ? "Catch up" : "Review"}
          <span aria-hidden="true">→</span>
        </button>
        <small>
          {unread.length > items.length
            ? `+${unread.length - items.length} more`
            : unread.length
              ? "Top of your list"
              : "Nothing waiting"}
        </small>
      </div>
    </section>
  );
}
