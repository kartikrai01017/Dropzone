"use client";

import type { JSX } from "react";
import { useMemo, useState } from "react";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";

export function DeadlinesView(): JSX.Element {
  const { deadlines } = useWorkspaceData();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return deadlines;
    return deadlines.filter((d) => d.title.toLowerCase().includes(q) || d.subject.toLowerCase().includes(q));
  }, [deadlines, query]);

  return (
    <div className="active view" id="view-deadlines">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
            {"Deadlines"}
          </div>
          <h1>{"Upcoming deadlines"}</h1>
          <div className="meta">
            <span>
              <b>{deadlines.length}</b> {"total"}
            </span>
          </div>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" data-action="deadline">
            <svg viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {"\n          Add deadline\n        "}
          </button>
        </div>
      </header>
      <p className="subtitle">{"All your class deadlines (saved locally in this demo)."}</p>
      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search deadlines" placeholder="Search deadlines…" type="text" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="card">
        <div className="card-head">
          <h3>{"Upcoming"}</h3>
          <span className="hint">{`${filtered.length} item${filtered.length === 1 ? "" : "s"}`}</span>
        </div>
        <div className="deadline-list">
          {filtered.length === 0 ? (
            <div className="empty" style={{ padding: "16px" }}>No deadlines yet. Add one from the header button.</div>
          ) : null}
          {filtered.map((item) => {
            const id = item.id || `${item.title}-${item.date}`;
            const dateLabel = (() => {
              try {
                return new Date(`${item.date}T${item.time}`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
              } catch {
                return item.date;
              }
            })();
            return (
              <a key={id} className="dl-row" href={item.documentId ? `/documents/${item.documentId}` : "/deadlines"} data-deadline-id={id}>
                <span className="dl-urg dl-urg-blue">
                  <span className="pip" />
                  {"Saved"}
                </span>
                <div>
                  <div className="dl-title">{item.title}</div>
                  <div className="dl-sub">{item.subject} · Deadline</div>
                </div>
                <div className="dl-when">
                  <b>{dateLabel}</b>
                  <span>{item.time}</span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
