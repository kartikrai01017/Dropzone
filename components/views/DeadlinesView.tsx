import type { JSX } from "react";

export function DeadlinesView(): JSX.Element {
  return (
    <div className="active view" id="view-deadlines">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
{"Deadlines"}
          </div>
          <h1>
{"Upcoming deadlines"}
          </h1>
          <div className="meta">
            <span>
              <b>
{"3"}
              </b>
{" due this week"}
            </span>
            <span className="sep" />
            <span>
{"5 total"}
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
      <p className="subtitle">
{"All your class deadlines, sorted by urgency."}
      </p>
      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search deadlines" placeholder="Search deadlines…" type="text" />
        </div>
        <div className="sort">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 6h18M6 12h12M9 18h6" />
          </svg>
          <span>
{"By urgency"}
          </span>
        </div>
        <div className="filters">
          <button className="filter active">
            <span className="pip" />
{"All"}
          </button>
          <button className="filter">
            <span className="pip" />
{"This week"}
          </button>
          <button className="filter">
            <span className="pip" />
{"Next week"}
          </button>
        </div>
      </div>
      <div className="card">
        <div className="card-head">
          <h3>
{"Upcoming"}
          </h3>
          <span className="hint">
{"3 due this week"}
          </span>
        </div>
        <div className="deadline-list">
          <a className="dl-row" href="/documents/module-4-notes">
            <span className="dl-urg dl-urg-red">
              <span className="pip" />
{"Tomorrow"}
            </span>
            <div>
              <div className="dl-title">
{"AOA Assignment"}
              </div>
              <div className="dl-sub">
{"Module 4 · Assignment · AOA"}
              </div>
            </div>
            <div className="dl-when">
              <b>
{"Oct 24"}
              </b>
              <span>
{"11:59 PM"}
              </span>
            </div>
          </a>
          <a className="dl-row" href="/documents/dbms-normalization-notes">
            <span className="dl-urg dl-urg-amber">
              <span className="pip" />
{"In 3 days"}
            </span>
            <div>
              <div className="dl-title">
{"DBMS Lab"}
              </div>
              <div className="dl-sub">
{"Lab 2 · Submission · DBMS"}
              </div>
            </div>
            <div className="dl-when">
              <b>
{"Oct 27"}
              </b>
              <span>
{"11:59 PM"}
              </span>
            </div>
          </a>
          <a className="dl-row" href="/documents/lab-3-walkthrough">
            <span className="dl-urg dl-urg-blue">
              <span className="pip" />
{"In 5 days"}
            </span>
            <div>
              <div className="dl-title">
{"OOP Test"}
              </div>
              <div className="dl-sub">
{"Module 3 · In class · OOP"}
              </div>
            </div>
            <div className="dl-when">
              <b>
{"Oct 29"}
              </b>
              <span>
{"90 min"}
              </span>
            </div>
          </a>
          <a className="dl-row" href="/documents/binary-trees-cheat-sheet">
            <span className="dl-urg dl-urg-blue">
              <span className="pip" />
{"In 8 days"}
            </span>
            <div>
              <div className="dl-title">
{"Data Structures Quiz"}
              </div>
              <div className="dl-sub">
{"Module 5 · Quiz · Data Structures"}
              </div>
            </div>
            <div className="dl-when">
              <b>
{"Nov 1"}
              </b>
              <span>
{"In class"}
              </span>
            </div>
          </a>
          <a className="dl-row" href="/documents/dbms-normalization-notes">
            <span className="dl-urg dl-urg-blue">
              <span className="pip" />
{"In 12 days"}
            </span>
            <div>
              <div className="dl-title">
{"DBMS Project Report"}
              </div>
              <div className="dl-sub">
{"Final · Submission · DBMS"}
              </div>
            </div>
            <div className="dl-when">
              <b>
{"Nov 5"}
              </b>
              <span>
{"11:59 PM"}
              </span>
            </div>
          </a>
        </div>
        <div className="dl-status">
          <span className="dot" />
          <span>
            <b>
{"3"}
            </b>
{" deadlines due this week · "}
            <b>
{"2"}
            </b>
{" next week"}
          </span>
        </div>
      </div>
    </div>
  );
}
