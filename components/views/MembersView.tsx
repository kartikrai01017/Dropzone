import type { JSX } from "react";

export function MembersView(): JSX.Element {
  return (
    <div className="active view" id="view-members">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
{"Members"}
          </div>
          <h1>
{"Members"}
          </h1>
          <div className="meta">
            <span>
              <b>
{"34"}
              </b>
{" members"}
            </span>
            <span className="sep" />
            <span>
{"2 admins"}
            </span>
            <span className="sep" />
            <span>
{"32 students"}
            </span>
          </div>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" data-action="invite-members">
            <svg viewBox="0 0 24 24">
              <path d="M12 5v14M5 12h14" />
            </svg>
{"\n          Invite members\n        "}
          </button>
        </div>
      </header>
      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7.5" />
              <path d="m20.5 20.5-4.2-4.2" />
            </svg>
          </span>
          <input aria-label="Search members" placeholder="Search classmates by name…" type="text" />
        </div>
        <div className="filters">
          <button className="filter active">
            <span className="pip" />
{"All"}
          </button>
          <button className="filter">
            <span className="pip" />
{"Admins"}
          </button>
          <button className="filter">
            <span className="pip" />
{"Students"}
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
      </div>
      <div className="card">
        <div className="card-head">
          <h3>
{"Members"}
          </h3>
          <span className="hint">
{"12 of 34"}
          </span>
        </div>
        <div className="members">
          <div className="member">
            <div className="member-avatar admin">
{"PC"}
            </div>
            <div className="member-name">
{"Prof. Chen"}
            </div>
            <span className="member-role admin">
              <span className="pip" />
{"Admin"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar admin">
{"DP"}
            </div>
            <div className="member-name">
{"Dr. Patel"}
            </div>
            <span className="member-role admin">
              <span className="pip" />
{"Admin"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"AR"}
            </div>
            <div className="member-name">
{"Alex Rivera"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"PR"}
            </div>
            <div className="member-name">
{"Priya Raman"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"AB"}
            </div>
            <div className="member-name">
{"Aisha Bello"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"ML"}
            </div>
            <div className="member-name">
{"Marcus Lee"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"DP"}
            </div>
            <div className="member-name">
{"Dev Patel"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"NR"}
            </div>
            <div className="member-name">
{"Nadia Rahman"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"IC"}
            </div>
            <div className="member-name">
{"Imani Cole"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="12" cy="19" r="1.5" />
              </svg>
            </button>
          </div>
          <div className="member">
            <div className="member-avatar student">
{"JK"}
            </div>
            <div className="member-name">
{"Jordan Kim"}
            </div>
            <span className="member-role">
              <span className="pip" />
{"Student"}
            </span>
            <button aria-label="More actions" className="member-menu" data-action="member-menu">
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
  );
}
