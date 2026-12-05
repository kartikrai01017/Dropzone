"use client";

import type { JSX } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { catchupBucket, catchupIcon } from "@/components/workspace/catchup-meta";
import { formatRelativeTime, type CatchupItem } from "@/lib/workspace";

type CatchupFilter = "all" | "needs" | "deadlines" | "files" | "read";

const FILTER_LABEL: Record<CatchupFilter, string> = {
  all: "Everything",
  needs: "Needs you",
  deadlines: "Deadlines",
  files: "New files",
  read: "Already read",
};

const FILTER_HINT: Record<CatchupFilter, string> = {
  all: "Everything since your last visit",
  needs: "Mentions and replies to you",
  deadlines: "Dates that are close",
  files: "Fresh class resources",
  read: "Already caught up",
};

function dismissOverlay() {
  window.dispatchEvent(new Event("dropzone:close-overlay"));
}

export function CatchupView(): JSX.Element {
  const data = useWorkspaceData();
  const [filter, setFilter] = useState<CatchupFilter>("all");
  const [undo, setUndo] = useState<{ ids: string[]; seq: number } | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    if (!undo) return;
    const id = window.setTimeout(() => setUndo(null), 8000);
    return () => window.clearTimeout(id);
  }, [undo]);

  const total = data.catchup.length;
  const unread = useMemo(() => data.catchup.filter((item) => !item.read), [data.catchup]);
  const readCount = total - unread.length;
  const percent = total ? Math.round((readCount / total) * 100) : 100;

  const counts = useMemo(
    () => ({
      all: data.catchup.length,
      needs: data.catchup.filter((item) => catchupBucket(item) === "needs").length,
      deadlines: data.catchup.filter((item) => item.type === "deadline").length,
      files: data.catchup.filter((item) => item.type === "file").length,
      read: data.catchup.filter((item) => item.read).length,
    }),
    [data.catchup],
  );

  const items = useMemo(() => {
    const match = (item: CatchupItem) => {
      if (filter === "needs") return catchupBucket(item) === "needs";
      if (filter === "deadlines") return item.type === "deadline";
      if (filter === "files") return item.type === "file";
      if (filter === "read") return Boolean(item.read);
      return true;
    };
    return data.catchup
      .filter(match)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.priority - b.priority);
  }, [data.catchup, filter]);

  const groups = useMemo(() => {
    if (filter !== "all") {
      return [{ key: filter, label: FILTER_LABEL[filter], hint: FILTER_HINT[filter], items }];
    }
    const buckets = [
      { key: "needs", label: "Needs you", hint: "Mentions and replies" },
      { key: "soon", label: "Coming up", hint: "Deadlines close by" },
      { key: "later", label: "Worth a look", hint: "Files, follow-ups and recognition" },
    ] as const;
    return buckets
      .map((bucket) => ({ ...bucket, items: items.filter((item) => catchupBucket(item) === bucket.key) }))
      .filter((group) => group.items.length > 0);
  }, [filter, items]);

  const markAll = () => {
    const ids = unread.map((item) => item.id);
    if (!ids.length) return;
    seqRef.current += 1;
    setUndo({ ids, seq: seqRef.current });
    data.markAllCatchupRead();
  };

  const undoAll = () => {
    undo?.ids.forEach((id) => data.markCatchupUnread(id));
    setUndo(null);
  };

  const toggleRead = (item: CatchupItem) => {
    if (item.read) data.markCatchupUnread(item.id);
    else data.markCatchupRead(item.id);
  };

  const openItem = (item: CatchupItem) => {
    data.markCatchupRead(item.id);
    dismissOverlay();
  };

  const headline = unread.length === 0 ? "Nothing waiting." : unread.length <= 2 ? "Almost clear." : "What you missed.";
  const subline =
    total === 0
      ? "Mentions, replies and deadlines will collect here."
      : unread.length === 0
        ? `${total} item${total === 1 ? "" : "s"} read. You're up to date.`
        : `${unread.length} unread · ${total} since your last visit`;

  const circumference = 2 * Math.PI * 20;
  const dashOffset = circumference - (percent / 100) * circumference;

  const emptyTitle =
    filter !== "all" ? "Nothing in this view." : unread.length ? "Nothing here yet." : "You're clear.";
  const emptyCopy =
    filter === "read"
      ? "Open an item and it will move here so you can find it again."
      : filter !== "all"
        ? "Try another view, or look at everything since your last visit."
        : "No mentions, replies or deadlines are waiting. Enjoy the quiet.";

  return (
    <div className="cu-panel">
      <header className="cu-head">
        <div className="cu-head-copy">
          <span className="cu-eyebrow">
            <span className="spark" />
            Catch-up
          </span>
          <h2>{headline}</h2>
          <p>{subline}</p>
        </div>
        <div className="cu-head-side">
          <div
            aria-label={`${readCount} of ${total} caught up`}
            className={`cu-ring${percent === 100 ? " complete" : ""}`}
            role="img"
          >
            <svg aria-hidden="true" viewBox="0 0 48 48">
              <circle className="cu-ring-track" cx="24" cy="24" r="20" />
              <circle
                className="cu-ring-fill"
                cx="24"
                cy="24"
                r="20"
                style={{ strokeDasharray: circumference, strokeDashoffset: dashOffset }}
              />
            </svg>
            <strong>
              {readCount}
              <span>/{total}</span>
            </strong>
          </div>
          {unread.length ? (
            <button className="btn btn-primary cu-mark-all" onClick={markAll} type="button">
              Mark all caught up
            </button>
          ) : (
            <span className="cu-clear-pill">✓ All clear</span>
          )}
        </div>
      </header>

      <div aria-label="Catch-up filters" className="cu-filters" role="group">
        {(Object.keys(FILTER_LABEL) as CatchupFilter[]).map((key) => (
          <button
            aria-pressed={filter === key}
            className="cu-filter"
            key={key}
            onClick={() => setFilter(key)}
            type="button"
          >
            {FILTER_LABEL[key]}
            <span>{counts[key]}</span>
          </button>
        ))}
      </div>

      <div className="cu-body">
        {groups.length === 0 ? (
          <div className="cu-empty">
            <span aria-hidden="true" className="cu-empty-mark">✓</span>
            <strong>{emptyTitle}</strong>
            <p>{emptyCopy}</p>
            {filter !== "all" && total > 0 ? (
              <button className="btn btn-secondary" onClick={() => setFilter("all")} type="button">
                Show everything
              </button>
            ) : (
              <button className="btn btn-primary" onClick={dismissOverlay} type="button">
                Back to class
              </button>
            )}
          </div>
        ) : (
          groups.map((group) => (
            <section className="cu-group" key={group.key}>
              <div className="cu-group-head">
                <h3>
                  {group.label}
                  <span>{group.items.length}</span>
                </h3>
                <p>{group.hint}</p>
              </div>
              {group.items.map((item) => (
                <article className={`cu-row${item.read ? " is-read" : ""}`} key={item.id}>
                  <button
                    aria-label={`${item.read ? "Mark unread" : "Mark caught up"}: ${item.title}`}
                    aria-pressed={Boolean(item.read)}
                    className={`cu-check${item.read ? " is-read" : ""}`}
                    onClick={() => toggleRead(item)}
                    type="button"
                  >
                    <svg aria-hidden="true" viewBox="0 0 16 16">
                      <path d="m3.5 8.5 3 3 6-7" />
                    </svg>
                  </button>
                  <Link
                    className="cu-hit"
                    href={item.documentId ? `/documents/${item.documentId}` : "/activity"}
                    onClick={() => openItem(item)}
                  >
                    <span aria-hidden="true" className={`cu-icon ${item.type}`}>
                      {catchupIcon(item.type)}
                    </span>
                    <span className="cu-copy">
                      <span className="cu-title">{item.title}</span>
                      <span className="cu-detail">{item.detail}</span>
                      <span className="cu-meta">
                        <span className={`cu-reason priority-${item.priority}`}>{item.reason}</span>
                        <span aria-hidden="true" className="cu-sep">·</span>
                        <time dateTime={item.createdAt}>{formatRelativeTime(item.createdAt)}</time>
                      </span>
                    </span>
                    <span aria-hidden="true" className="cu-chevron">→</span>
                  </Link>
                </article>
              ))}
            </section>
          ))
        )}

        {undo ? (
          <div aria-live="polite" className="cu-undo" role="status">
            <span>
              <strong>{undo.ids.length}</strong> marked caught up
            </span>
            <button onClick={undoAll} type="button">Undo</button>
            <span className="cu-undo-timer" key={undo.seq} />
          </div>
        ) : null}
      </div>

      <footer className="cu-foot">
        <span className="cu-private">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect height="10" rx="2" width="14" x="5" y="10" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Only you can see what you&apos;ve read
        </span>
        <div className="cu-foot-actions">
          <label className="cu-digest">
            <span>Digest</span>
            <select
              aria-label="Catch-up digest frequency"
              onChange={(event) =>
                data.setDigest({
                  ...data.digest,
                  frequency: event.target.value as "daily" | "weekly" | "off",
                })
              }
              value={data.digest.frequency}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="off">Off</option>
            </select>
          </label>
          <Link className="cu-activity" href="/activity" onClick={dismissOverlay}>
            Class activity →
          </Link>
        </div>
      </footer>
    </div>
  );
}
