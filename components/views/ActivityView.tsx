"use client";

import type { JSX } from "react";
import { useMemo, useState } from "react";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";

export function ActivityView(): JSX.Element {
  const { activity } = useWorkspaceData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "upload" | "comment" | "annotation" | "deadline">("all");

  const filtered = useMemo(() => {
    return activity.filter((item) => {
      if (filter === "upload" && item.type !== "upload") return false;
      if (filter === "comment" && item.type !== "comment") return false;
      if (filter === "annotation" && item.type !== "annotation" && item.type !== "important") return false;
      if (filter === "deadline" && item.type !== "deadline") return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.person.toLowerCase().includes(q)
      );
    });
  }, [activity, query, filter]);

  return (
    <div className="active view" data-react-view="true" id="view-activity">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
            {"Activity"}
          </div>
          <h1>{"Activity"}</h1>
          <div className="meta">
            <span>
              <b>{activity.length}</b> {"entries"}
            </span>
          </div>
        </div>
        <div className="head-actions">
          <button className="btn btn-secondary" onClick={() => window.dispatchEvent(new Event("dropzone:open-catchup"))} type="button">My catch-up</button>
        </div>
      </header>
      <p className="subtitle">{"Recent contributions and updates from your class (including what you added in this browser)."}</p>
      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search activity" placeholder="Search activity…" type="text" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="filters">
          <button type="button" className={`filter${filter === "all" ? " active" : ""}`} onClick={() => setFilter("all")}>
            <span className="pip" />
            {"All"}
          </button>
          <button type="button" className={`filter${filter === "upload" ? " active" : ""}`} onClick={() => setFilter("upload")}>
            <span className="pip" />
            {"Uploads"}
          </button>
          <button type="button" className={`filter${filter === "comment" ? " active" : ""}`} onClick={() => setFilter("comment")}>
            <span className="pip" />
            {"Answers"}
          </button>
          <button type="button" className={`filter${filter === "annotation" ? " active" : ""}`} onClick={() => setFilter("annotation")}>
            <span className="pip" />
            {"Notes"}
          </button>
          <button type="button" className={`filter${filter === "deadline" ? " active" : ""}`} onClick={() => setFilter("deadline")}>
            <span className="pip" />
            {"Deadlines"}
          </button>
        </div>
      </div>
      <div className="card" style={{ flex: "1" }}>
        <div className="card-head">
          <h3>{"Recent activity"}</h3>
          <span className="hint">{"Newest first"}</span>
        </div>
        <div className="feed">
          {filtered.length === 0 ? (
            <div className="empty" style={{ padding: "16px" }}>
              No activity yet. Upload a file or add a deadline to see it here.
            </div>
          ) : null}
          {filtered.map((item) => {
            const iconClass = item.type === "upload" ? "doc" : item.type === "deadline" ? "dl" : item.type === "comment" ? "ans" : "note";
            const icon = item.type === "upload" ? "↥" : item.type === "deadline" ? "▦" : item.type === "comment" ? "☷" : "✎";
            return (
              <a
                key={item.id}
                className={`feed-row${item.time === "Just now" ? " new" : ""}`}
                href={item.documentId ? `/documents/${item.documentId}` : "/activity"}
              >
                <span className={`feed-ico ${iconClass}`}>{icon}</span>
                <div className="feed-main">
                  <div className="feed-title">
                    {item.title}
                    {item.time === "Just now" ? <span className="new-badge">New</span> : null}
                  </div>
                  <div className="feed-meta">
                    <b>{item.person}</b> · {item.detail}
                  </div>
                </div>
                <span className="feed-time">{item.time}</span>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
