import type { JSX } from "react";

export function ActivityView(): JSX.Element {
  return (
    <div className="active view" id="view-activity">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
{"Activity"}
          </div>
          <h1>
{"Activity"}
          </h1>
          <div className="meta">
            <span>
              <b>
{"24"}
              </b>
{" contributions this week"}
            </span>
            <span className="sep" />
            <span>
{"AOA most active"}
            </span>
          </div>
        </div>
      </header>
      <p className="subtitle">
{"Recent contributions and updates from your class."}
      </p>
      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search activity" placeholder="Search activity…" type="text" />
        </div>
        <div className="filters">
          <button className="filter active">
            <span className="pip" />
{"All"}
          </button>
          <button className="filter">
            <span className="pip" />
{"Uploads"}
          </button>
          <button className="filter">
            <span className="pip" />
{"Notes"}
          </button>
          <button className="filter">
            <span className="pip" />
{"Answers"}
          </button>
        </div>
      </div>
      <div className="card" style={{ flex: "1" }}>
        <div className="card-head">
          <h3>
{"Recent activity"}
          </h3>
          <span className="hint">
{"Newest first"}
          </span>
        </div>
        <div className="feed">
          <a className="feed-row new" href="/documents/module-4-notes">
            <span className="feed-ico doc">
              <svg viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"Module 4 notes uploaded "}
                <span className="new-badge">
{"New"}
                </span>
              </div>
              <div className="feed-meta">
                <b>
{"Priya Raman"}
                </b>
{" · AOA · 28 pages"}
              </div>
            </div>
            <span className="feed-time">
{"20 min"}
            </span>
          </a>
          <a className="feed-row" href="/documents/section-4-2-marked-important">
            <span className="feed-ico note">
              <svg viewBox="0 0 24 24">
                <path d="M4 4h16v16H4z" />
                <path d="M8 8h8M8 12h8M8 16h5" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"Section 4.2 marked important"}
              </div>
              <div className="feed-meta">
                <b>
{"Aisha Bello"}
                </b>
{" · AOA notes · 3 highlights"}
              </div>
            </div>
            <span className="feed-time">
{"1 hr"}
            </span>
          </a>
          <a className="feed-row" href="/documents/dbms-normalization-notes">
            <span className="feed-ico ans">
              <svg viewBox="0 0 24 24">
                <path d="M20.5 14.5a2 2 0 0 1-2 2H8l-4.5 4v-16a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10Z" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"New answer in normalization thread"}
              </div>
              <div className="feed-meta">
                <b>
{"Marcus Lee"}
                </b>
{" · DBMS · 9 replies"}
              </div>
            </div>
            <span className="feed-time">
{"2 hrs"}
            </span>
          </a>
          <a className="feed-row" href="/documents/lab-3-walkthrough">
            <span className="feed-ico doc">
              <svg viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"Lab 3 walkthrough added"}
              </div>
              <div className="feed-meta">
                <b>
{"Dev Patel"}
                </b>
{" · OOP · 12 min read"}
              </div>
            </div>
            <span className="feed-time">
{"Yest."}
            </span>
          </a>
          <a className="feed-row" href="/documents/quiz-2-solutions">
            <span className="feed-ico doc">
              <svg viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"Quiz 2 solutions posted"}
              </div>
              <div className="feed-meta">
                <b>
{"Nadia Rahman"}
                </b>
{" · DBMS · 14 questions"}
              </div>
            </div>
            <span className="feed-time">
{"2 days"}
            </span>
          </a>
          <a className="feed-row" href="/documents/week-6-revision-checklist">
            <span className="feed-ico note">
              <svg viewBox="0 0 24 24">
                <path d="M4 4h16v16H4z" />
                <path d="M8 8h8M8 12h8M8 16h5" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"Week 6 revision checklist added"}
              </div>
              <div className="feed-meta">
                <b>
{"Imani Cole"}
                </b>
{" · DBMS · 5 items"}
              </div>
            </div>
            <span className="feed-time">
{"3 days"}
            </span>
          </a>
          <a className="feed-row" href="/deadlines">
            <span className="feed-ico dl">
              <svg viewBox="0 0 24 24">
                <rect height="16" rx="2.5" width="17" x="3.5" y="4.5" />
                <path d="M8 2.5v4M16 2.5v4M3.5 10h17" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"AOA assignment moved to tomorrow"}
              </div>
              <div className="feed-meta">
                <b>
{"Prof. Chen"}
                </b>
{" · Deadline changed · was Oct 22"}
              </div>
            </div>
            <span className="feed-time">
{"Yest."}
            </span>
          </a>
          <a className="feed-row" href="/documents/midterm-review-deck">
            <span className="feed-ico doc">
              <svg viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
            </span>
            <div className="feed-main">
              <div className="feed-title">
{"Midterm review deck uploaded"}
              </div>
              <div className="feed-meta">
                <b>
{"Prof. Chen"}
                </b>
{" · AOA · 42 slides"}
              </div>
            </div>
            <span className="feed-time">
{"4 days"}
            </span>
          </a>
        </div>
        <div className="feed-foot">
          <a className="link" href="/activity">
{"View all activity"}
          </a>
        </div>
      </div>
    </div>
  );
}
