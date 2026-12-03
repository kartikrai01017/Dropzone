import type { JSX } from "react";
import { CatchupCard } from "@/components/workspace/CatchupCard";
import { CatchupTrigger } from "@/components/workspace/CatchupTrigger";

export function HomeView(): JSX.Element {
  return (
    <div className="active view" id="view-home">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
            {"Class Home"}
          </div>
          <h1>
            {"Data Structures 201"}
          </h1>
          <div className="meta">
            <span>
              <b>
                {"CS 201"}
              </b>
            </span>
            <span className="sep" />
            <span>
              {"Fall 2026"}
            </span>
            <span className="sep" />
            <span>
              <b>
                {"34"}
              </b>
              {" members"}
            </span>
          </div>
        </div>
        <div className="head-actions">
          <CatchupTrigger />
          <a aria-label="View class members" className="avatar-stack" href="/members">
            <span className="mini">
              {"PR"}
            </span>
            <span className="mini">
              {"AB"}
            </span>
            <span className="mini">
              {"ML"}
            </span>
            <span className="more">
              {"+31"}
            </span>
          </a>
          <button className="btn btn-primary" data-action="upload">
            <svg viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {"\r\n          Share a file\r\n        "}
          </button>
        </div>
      </header>
      <div className="search-wrap">
        <div className="search-hero" data-search-trigger="" role="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search this class" placeholder="Find a PDF, note, or slide…" type="text" />
          <span className="kbd">
            {"⌘ K"}
          </span>
          <span className="scope">
            <span className="scope-dot" />
            <span className="scope-txt">
              {"This class"}
            </span>
          </span>
        </div>
        <div className="search-panel" id="search-panel">
          <div className="sp-section">
            <div className="sp-label">
              {"Recent searches"}
            </div>
            <div className="sp-chips">
              <span className="sp-chip">
                <span className="pip" />
                {"DBMS normalization"}
              </span>
              <span className="sp-chip">
                <span className="pip" />
                {"AOA Module 4"}
              </span>
            </div>
          </div>
          <div className="sp-section">
            <div className="sp-label">
              {"Quick filters"}
            </div>
            <div className="sp-filters">
              <button className="sp-filter">
                {"PDFs"}
              </button>
              <button className="sp-filter">
                {"Notes"}
              </button>
              <button className="sp-filter">
                {"Slides"}
              </button>
            </div>
          </div>
          <div className="sp-results">
            <div className="sp-empty">
              {"Results will appear here as you type."}
            </div>
          </div>
          <div className="sp-foot">
            <span className="sp-hint">
              <kbd>
                {"Esc"}
              </kbd>
              {" to close"}
            </span>
          </div>
        </div>
      </div>
      <div className="filters">
        <button className="filter active">
          <span className="pip" />
          {"All"}
        </button>
        <button className="filter">
          <span className="pip" />
          {"PDFs"}
        </button>
        <button className="filter">
          <span className="pip" />
          {"Notes"}
        </button>
        <button className="filter">
          <span className="pip" />
          {"Slides"}
        </button>
        <div className="filter-more">
          <button aria-label="More filters" className="filter-icon" data-filter-toggle="">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
          </button>
          <div className="filter-popover" id="filter-popover">
            <div className="fp-title">
              {"More filters"}
            </div>
            <label className="fp-row">
              <input type="checkbox" />
              {" Recent / date added"}
            </label>
            <label className="fp-row">
              <input type="checkbox" />
              {" Subject"}
            </label>
            <label className="fp-row">
              <input type="checkbox" />
              {" File type"}
            </label>
            <label className="fp-row">
              <input type="checkbox" />
              {" Uploaded by"}
            </label>
          </div>
        </div>
      </div>
      <section aria-labelledby="docs-title">
        <div className="sec-head">
          <div className="sec-title">
            <h2 id="docs-title">
              {"Documents"}
            </h2>
            <span className="count">
              {"12 this week"}
            </span>
          </div>
          <a className="link" href="/library">
            {"View all\r\n          "}
            <svg viewBox="0 0 24 24">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
        <div className="docs-grid">
          <a className="doc" data-document-id="module-4-notes" href="/documents/module-4-notes">
            <div className="doc-thumb pdf">
              <div className="lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </span>
            </div>
            <div className="doc-body">
              <div className="doc-top">
                <div className="doc-title">
                  {"Module 4 notes"}
                </div>
              </div>
              <div className="doc-meta">
                <span className="file-chip file-pdf">
                  <span className="pip" />
                  {"PDF"}
                </span>
                <span className="sep" />
                <span>
                  {"AOA"}
                </span>
                <span className="sep" />
                <span>
                  {"Oct 22"}
                </span>
                <span className="sep" />
                <span>
                  {"28 pages"}
                </span>
              </div>
              <div className="doc-foot">
                <span className="doc-author">
                  <span className="mini">
                    {"PR"}
                  </span>
                  {"Priya Raman"}
                </span>
              </div>
            </div>
          </a>
          <a className="doc" data-document-id="section-4-2-marked-important" href="/documents/section-4-2-marked-important">
            <div className="doc-thumb note">
              <div className="lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M4 4h16v16H4z" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
                </svg>
              </span>
            </div>
            <div className="doc-body">
              <div className="doc-top">
                <div className="doc-title">
                  {"Section 4.2 marked important"}
                </div>
              </div>
              <div className="doc-meta">
                <span className="file-chip file-note">
                  <span className="pip" />
                  {"Note"}
                </span>
                <span className="sep" />
                <span>
                  {"AOA"}
                </span>
                <span className="sep" />
                <span>
                  {"Oct 22"}
                </span>
                <span className="sep" />
                <span>
                  {"3 highlights"}
                </span>
              </div>
              <div className="doc-foot">
                <span className="doc-author">
                  <span className="mini">
                    {"AB"}
                  </span>
                  {"Aisha Bello"}
                </span>
              </div>
            </div>
          </a>
          <a className="doc" data-document-id="lab-3-walkthrough" href="/documents/lab-3-walkthrough">
            <div className="doc-thumb pdf">
              <div className="lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </span>
            </div>
            <div className="doc-body">
              <div className="doc-top">
                <div className="doc-title">
                  {"Lab 3 walkthrough"}
                </div>
              </div>
              <div className="doc-meta">
                <span className="file-chip file-pdf">
                  <span className="pip" />
                  {"PDF"}
                </span>
                <span className="sep" />
                <span>
                  {"OOP"}
                </span>
                <span className="sep" />
                <span>
                  {"Oct 21"}
                </span>
                <span className="sep" />
                <span>
                  {"12 min read"}
                </span>
              </div>
              <div className="doc-foot">
                <span className="doc-author">
                  <span className="mini">
                    {"DP"}
                  </span>
                  {"Dev Patel"}
                </span>
              </div>
            </div>
          </a>
          <a className="doc" data-document-id="midterm-review-deck" href="/documents/midterm-review-deck">
            <div className="doc-thumb slide">
              <div className="lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M3 4h18v12H3z" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
              </span>
            </div>
            <div className="doc-body">
              <div className="doc-top">
                <div className="doc-title">
                  {"Midterm review deck"}
                </div>
              </div>
              <div className="doc-meta">
                <span className="file-chip file-slide">
                  <span className="pip" />
                  {"Slides"}
                </span>
                <span className="sep" />
                <span>
                  {"AOA"}
                </span>
                <span className="sep" />
                <span>
                  {"Oct 20"}
                </span>
                <span className="sep" />
                <span>
                  {"42 slides"}
                </span>
              </div>
              <div className="doc-foot">
                <span className="doc-author">
                  <span className="mini">
                    {"PC"}
                  </span>
                  {"Prof. Chen"}
                </span>
              </div>
            </div>
          </a>
          <a className="doc" data-document-id="quiz-2-solutions" href="/documents/quiz-2-solutions">
            <div className="doc-thumb pdf">
              <div className="lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </span>
            </div>
            <div className="doc-body">
              <div className="doc-top">
                <div className="doc-title">
                  {"Quiz 2 solutions"}
                </div>
              </div>
              <div className="doc-meta">
                <span className="file-chip file-pdf">
                  <span className="pip" />
                  {"PDF"}
                </span>
                <span className="sep" />
                <span>
                  {"DBMS"}
                </span>
                <span className="sep" />
                <span>
                  {"Oct 19"}
                </span>
                <span className="sep" />
                <span>
                  {"14 questions"}
                </span>
              </div>
              <div className="doc-foot">
                <span className="doc-author">
                  <span className="mini">
                    {"NR"}
                  </span>
                  {"Nadia Rahman"}
                </span>
              </div>
            </div>
          </a>
          <a className="doc" data-document-id="midterm-study-guide" href="/documents/midterm-study-guide">
            <div className="doc-thumb pdf">
              <div className="lines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <span className="ico">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </span>
            </div>
            <div className="doc-body">
              <div className="doc-top">
                <div className="doc-title">
                  {"Midterm study guide"}
                </div>
              </div>
              <div className="doc-meta">
                <span className="file-chip file-pdf">
                  <span className="pip" />
                  {"PDF"}
                </span>
                <span className="sep" />
                <span>
                  {"AOA"}
                </span>
                <span className="sep" />
                <span>
                  {"Oct 18"}
                </span>
                <span className="sep" />
                <span>
                  {"9 pages"}
                </span>
              </div>
              <div className="doc-foot">
                <span className="doc-author">
                  <span className="mini">
                    {"JK"}
                  </span>
                  {"Jordan Kim"}
                </span>
              </div>
            </div>
          </a>
        </div>
      </section>
      <CatchupCard />
      <div className="bottom-grid">
        <div className="card">
          <div className="card-head">
            <h3>
              {"Upcoming deadlines"}
            </h3>
            <a className="link" href="/deadlines">
              {"View all"}
            </a>
          </div>
          <div className="timeline">
            <div className="tl-today">
              <span className="tl-dot tl-dot-today" />
              <span className="tl-label">
                {"Today"}
              </span>
            </div>
            <a className="tl-item tl-urgent" href="/documents/module-4-notes" style={{ marginTop: "10px" }}>
              <span className="tl-dot" />
              <div className="tl-body">
                <div className="dl-title">
                  {"AOA Assignment"}
                </div>
                <div className="dl-sub">
                  {"Module 4 · Assignment"}
                </div>
              </div>
              <div className="dl-when">
                <b>
                  {"Oct 24"}
                </b>
                {"11:59 PM"}
              </div>
            </a>
            <a className="tl-item tl-amber" href="/documents/dbms-normalization-notes" style={{ marginTop: "20px" }}>
              <span className="tl-dot" />
              <div className="tl-body">
                <div className="dl-title">
                  {"DBMS Lab"}
                </div>
                <div className="dl-sub">
                  {"Lab 2 · Submission"}
                </div>
              </div>
              <div className="dl-when">
                <b>
                  {"Oct 27"}
                </b>
                {"11:59 PM"}
              </div>
            </a>
            <a className="tl-item tl-blue" href="/documents/lab-3-walkthrough" style={{ marginTop: "20px" }}>
              <span className="tl-dot" />
              <div className="tl-body">
                <div className="dl-title">
                  {"OOP Test"}
                </div>
                <div className="dl-sub">
                  {"Module 3 · In class"}
                </div>
              </div>
              <div className="dl-when">
                <b>
                  {"Oct 29"}
                </b>
                {"90 min"}
              </div>
            </a>
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <h3>
              {"What's new"}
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
          </div>
          <div className="feed-foot">
            <span className="note">
              {"Aggregated from "}
              <b>
                {"34 students"}
              </b>
              {" · no individual search data"}
            </span>
            <a className="link" href="/activity">
              {"View all\r\n            "}
              <svg viewBox="0 0 24 24">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
