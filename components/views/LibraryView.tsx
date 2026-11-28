import type { JSX } from "react";

export function LibraryView(): JSX.Element {
  return (
    <div className="active view" id="view-library">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
{"Library"}
          </div>
          <h1>
{"Library"}
          </h1>
          <div className="meta">
            <span>
              <b>
{"34"}
              </b>
{" documents"}
            </span>
            <span className="sep" />
            <span>
{"5 subjects"}
            </span>
          </div>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" data-action="upload">
            <svg viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
{"\n          Share a file\n        "}
          </button>
        </div>
      </header>
      <p className="subtitle">
{"All your class resources, organized in one place."}
      </p>
      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search library" id="lib-search" placeholder="Search documents, subjects, or tags…" type="text" />
        </div>
        <div className="sort" id="sort-btn">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 6h18M6 12h12M9 18h6" />
          </svg>
          <span id="sort-label">
{"Recently added"}
          </span>
        </div>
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
      <div id="library-groups">
        <div className="subject" data-subject="Data Structures">
          <div aria-expanded="true" className="subject-head" role="button" tabIndex={0}>
            <span className="subject-chevron">
              <svg viewBox="0 0 24 24">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </span>
            <span className="subject-name">
{"Data Structures"}
            </span>
            <span className="subject-count">
{"4 documents"}
            </span>
          </div>
          <div className="subject-body">
            <div className="doc-row" data-date="Oct 16" data-document-id="binary-trees-cheat-sheet" data-subject="Data Structures" data-title="Binary Trees Cheat Sheet" data-uploader="Priya Raman" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Binary Trees Cheat Sheet"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
{"PDF"}
                  </span>
                  <span className="sep" />
                  <span>
{"AOA"}
                  </span>
                  <span className="sep" />
                  <span>
{"Oct 16"}
                  </span>
                  <span className="sep" />
                  <span>
{"6 pages"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Data Structures"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"PR"}
                </span>
{"Priya Raman"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 16"}
                </b>
{"2 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 17" data-document-id="graph-algorithms-recap" data-subject="Data Structures" data-title="Graph Algorithms Recap" data-uploader="Dev Patel" role="link" tabIndex={0}>
              <div className="doc-row-icon slide">
                <svg viewBox="0 0 24 24">
                  <path d="M3 4h18v12H3z" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Graph Algorithms Recap"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip slide">
{"Slides"}
                  </span>
                  <span className="sep" />
                  <span>
{"AOA"}
                  </span>
                  <span className="sep" />
                  <span>
{"Oct 17"}
                  </span>
                  <span className="sep" />
                  <span>
{"18 slides"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Data Structures"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"DP"}
                </span>
{"Dev Patel"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 17"}
                </b>
{"1 day ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 21" data-document-id="lab-3-walkthrough" data-subject="Data Structures" data-title="Lab 3 Walkthrough" data-uploader="Dev Patel" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Lab 3 Walkthrough"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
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
              </div>
              <span className="doc-row-subject">
{"Data Structures"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"DP"}
                </span>
{"Dev Patel"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 21"}
                </b>
{"3 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 20" data-document-id="midterm-review-deck" data-subject="Data Structures" data-title="Midterm Review Deck" data-uploader="Prof. Chen" role="link" tabIndex={0}>
              <div className="doc-row-icon slide">
                <svg viewBox="0 0 24 24">
                  <path d="M3 4h18v12H3z" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Midterm Review Deck"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip slide">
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
              </div>
              <span className="doc-row-subject">
{"Data Structures"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"PC"}
                </span>
{"Prof. Chen"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 20"}
                </b>
{"4 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="subject collapsed" data-subject="Database Management">
          <div aria-expanded="false" className="subject-head" role="button" tabIndex={0}>
            <span className="subject-chevron">
              <svg viewBox="0 0 24 24">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </span>
            <span className="subject-name">
{"Database Management"}
            </span>
            <span className="subject-count">
{"4 documents"}
            </span>
          </div>
          <div className="subject-body">
            <div className="doc-row" data-date="Oct 18" data-document-id="dbms-normalization-notes" data-subject="Database Management" data-title="DBMS Normalization Notes" data-uploader="Marcus Lee" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"DBMS Normalization Notes"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
{"PDF"}
                  </span>
                  <span className="sep" />
                  <span>
{"DBMS"}
                  </span>
                  <span className="sep" />
                  <span>
{"Oct 18"}
                  </span>
                  <span className="sep" />
                  <span>
{"22 pages"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Database Management"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"ML"}
                </span>
{"Marcus Lee"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 18"}
                </b>
{"6 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 19" data-document-id="isolation-levels-discussion" data-subject="Database Management" data-title="Isolation Levels Discussion" data-uploader="Aisha Bello" role="link" tabIndex={0}>
              <div className="doc-row-icon note">
                <svg viewBox="0 0 24 24">
                  <path d="M4 4h16v16H4z" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Isolation Levels Discussion"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip note">
{"Note"}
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
{"9 replies"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Database Management"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"AB"}
                </span>
{"Aisha Bello"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 19"}
                </b>
{"5 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 19" data-document-id="quiz-2-solutions" data-subject="Database Management" data-title="Quiz 2 Solutions" data-uploader="Nadia Rahman" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Quiz 2 Solutions"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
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
              </div>
              <span className="doc-row-subject">
{"Database Management"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"NR"}
                </span>
{"Nadia Rahman"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 19"}
                </b>
{"5 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 19" data-document-id="week-6-revision-checklist" data-subject="Database Management" data-title="Week 6 Revision Checklist" data-uploader="Imani Cole" role="link" tabIndex={0}>
              <div className="doc-row-icon doc">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 13h6M9 17h4" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Week 6 Revision Checklist"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip doc">
{"Doc"}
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
{"5 items"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Database Management"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"IC"}
                </span>
{"Imani Cole"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 19"}
                </b>
{"5 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="subject collapsed" data-subject="Design and Analysis of Algorithms">
          <div aria-expanded="false" className="subject-head" role="button" tabIndex={0}>
            <span className="subject-chevron">
              <svg viewBox="0 0 24 24">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </span>
            <span className="subject-name">
{"Design and Analysis of Algorithms"}
            </span>
            <span className="subject-count">
{"3 documents"}
            </span>
          </div>
          <div className="subject-body">
            <div className="doc-row" data-date="Oct 22" data-document-id="module-4-notes" data-subject="Design and Analysis of Algorithms" data-title="Module 4 Notes" data-uploader="Priya Raman" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Module 4 Notes"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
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
              </div>
              <span className="doc-row-subject">
{"Design and Analysis of Algorithms"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"PR"}
                </span>
{"Priya Raman"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 22"}
                </b>
{"2 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 22" data-document-id="section-4-2-marked-important" data-subject="Design and Analysis of Algorithms" data-title="Section 4.2 Marked Important" data-uploader="Aisha Bello" role="link" tabIndex={0}>
              <div className="doc-row-icon note">
                <svg viewBox="0 0 24 24">
                  <path d="M4 4h16v16H4z" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Section 4.2 Marked Important"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip note">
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
              </div>
              <span className="doc-row-subject">
{"Design and Analysis of Algorithms"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"AB"}
                </span>
{"Aisha Bello"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 22"}
                </b>
{"2 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 18" data-document-id="midterm-study-guide" data-subject="Design and Analysis of Algorithms" data-title="Midterm Study Guide" data-uploader="Jordan Kim" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Midterm Study Guide"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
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
              </div>
              <span className="doc-row-subject">
{"Design and Analysis of Algorithms"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"JK"}
                </span>
{"Jordan Kim"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 18"}
                </b>
{"6 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="subject collapsed" data-subject="Discrete Mathematics">
          <div aria-expanded="false" className="subject-head" role="button" tabIndex={0}>
            <span className="subject-chevron">
              <svg viewBox="0 0 24 24">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </span>
            <span className="subject-name">
{"Discrete Mathematics"}
            </span>
            <span className="subject-count">
{"2 documents"}
            </span>
          </div>
          <div className="subject-body">
            <div className="doc-row" data-date="Oct 15" data-document-id="logic-and-proofs-slides" data-subject="Discrete Mathematics" data-title="Logic and Proofs Slides" data-uploader="Prof. Chen" role="link" tabIndex={0}>
              <div className="doc-row-icon slide">
                <svg viewBox="0 0 24 24">
                  <path d="M3 4h18v12H3z" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Logic and Proofs Slides"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip slide">
{"Slides"}
                  </span>
                  <span className="sep" />
                  <span>
{"Discrete Math"}
                  </span>
                  <span className="sep" />
                  <span>
{"Oct 15"}
                  </span>
                  <span className="sep" />
                  <span>
{"34 slides"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Discrete Mathematics"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"PC"}
                </span>
{"Prof. Chen"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 15"}
                </b>
{"9 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 14" data-document-id="set-theory-summary" data-subject="Discrete Mathematics" data-title="Set Theory Summary" data-uploader="Imani Cole" role="link" tabIndex={0}>
              <div className="doc-row-icon doc">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 13h6M9 17h4" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Set Theory Summary"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip doc">
{"Doc"}
                  </span>
                  <span className="sep" />
                  <span>
{"Discrete Math"}
                  </span>
                  <span className="sep" />
                  <span>
{"Oct 14"}
                  </span>
                  <span className="sep" />
                  <span>
{"7 pages"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Discrete Mathematics"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"IC"}
                </span>
{"Imani Cole"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 14"}
                </b>
{"10 days ago"}
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        <div className="other collapsed" data-subject="Other">
          <div aria-expanded="false" className="other-head" role="button" tabIndex={0}>
            <span className="other-chevron">
              <svg viewBox="0 0 24 24">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </span>
            <span className="other-name">
{"Other documents"}
            </span>
            <span className="other-count">
{"3 documents"}
            </span>
          </div>
          <div className="other-body">
            <div className="doc-row" data-date="Sep 1" data-document-id="course-syllabus" data-subject="Other" data-title="Course Syllabus" data-uploader="Prof. Chen" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Course Syllabus"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
{"PDF"}
                  </span>
                  <span className="sep" />
                  <span>
{"General"}
                  </span>
                  <span className="sep" />
                  <span>
{"Sep 1"}
                  </span>
                  <span className="sep" />
                  <span>
{"12 pages"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Other"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"PC"}
                </span>
{"Prof. Chen"}
              </span>
              <span className="doc-row-date">
                <b>
{"Sep 1"}
                </b>
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Sep 2" data-document-id="academic-calendar-2026" data-subject="Other" data-title="Academic Calendar 2026" data-uploader="Admin" role="link" tabIndex={0}>
              <div className="doc-row-icon pdf">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Academic Calendar 2026"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip pdf">
{"PDF"}
                  </span>
                  <span className="sep" />
                  <span>
{"General"}
                  </span>
                  <span className="sep" />
                  <span>
{"Sep 2"}
                  </span>
                  <span className="sep" />
                  <span>
{"4 pages"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Other"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"AD"}
                </span>
{"Admin"}
              </span>
              <span className="doc-row-date">
                <b>
{"Sep 2"}
                </b>
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
            <div className="doc-row" data-date="Oct 5" data-document-id="group-project-guidelines" data-subject="Other" data-title="Group Project Guidelines" data-uploader="Prof. Chen" role="link" tabIndex={0}>
              <div className="doc-row-icon doc">
                <svg viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M9 13h6M9 17h4" />
                </svg>
              </div>
              <div>
                <div className="doc-row-title">
{"Group Project Guidelines"}
                </div>
                <div className="doc-row-meta">
                  <span className="chip doc">
{"Doc"}
                  </span>
                  <span className="sep" />
                  <span>
{"General"}
                  </span>
                  <span className="sep" />
                  <span>
{"Oct 5"}
                  </span>
                  <span className="sep" />
                  <span>
{"8 pages"}
                  </span>
                </div>
              </div>
              <span className="doc-row-subject">
{"Other"}
              </span>
              <span className="doc-row-uploader">
                <span className="mini">
{"PC"}
                </span>
{"Prof. Chen"}
              </span>
              <span className="doc-row-date">
                <b>
{"Oct 5"}
                </b>
              </span>
              <button aria-label="More actions" className="doc-row-menu">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
