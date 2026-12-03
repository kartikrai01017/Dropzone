import type { JSX } from "react";
import type { DemoClass } from "@/lib/classes";

export type SidebarProps = {
  classes: DemoClass[];
  selectedClass: string;
  profileDisplay: { name: string; avatarMark: string; roleLabel: string; email: string } | null;
  onSelectClass: (name: string) => void;
};

export function Sidebar({ classes, selectedClass, profileDisplay, onSelectClass }: SidebarProps): JSX.Element {
  const name = profileDisplay?.name || "Alex Rivera";
  const mark = profileDisplay?.avatarMark || "AR";
  const role = profileDisplay?.roleLabel || "Student · Section A";
  const email = profileDisplay?.email || "alex.rivera@uni.edu";
  return (
    <aside className="sidebar">
    <div className="brand">
      <div aria-hidden="true" className="brand-mark">
        <svg viewBox="0 0 24 24">
          <path d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M15 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      </div>
      <div>
        <div className="brand-name">
{"Dropzone"}
        </div>
        <div className="brand-sub">
{"Shared class workspace"}
        </div>
      </div>
    </div>
    <div className="class-wrap" style={{ position: "relative", margin: "0 2px 16px" }}>
      <button aria-label="Switch class" aria-expanded="false" className="class-pill" data-class-toggle="">
        <span className="cp-icon">
          <svg viewBox="0 0 24 24">
            <rect height="16" rx="2.5" width="17" x="3.5" y="4.5" />
            <path d="M3.5 9.5h17M8.5 4.5v5" />
          </svg>
        </span>
        <span className="cp-copy">
          <span className="cp-label">
{"Class"}
          </span>
          <span className="cp-name">
            {selectedClass}
          </span>
        </span>
        <span aria-hidden="true" className="cp-chev">
          <svg viewBox="0 0 24 24">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>
      <div className="class-dropdown" id="class-dropdown">
        <div className="cd-quick-actions">
          <button className="cd-create" data-action="create-class" type="button">
            <span aria-hidden="true" className="cd-create-icon">
              <svg viewBox="0 0 24 24">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span>Create class</span>
          </button>
          <form className="cd-join" onSubmit={(event) => event.preventDefault()}>
            <input aria-label="Class code" autoComplete="off" inputMode="numeric" maxLength={4} name="class-code" placeholder="Class code" type="text" />
            <button aria-label="Join a class" data-action="join-class" type="submit">Join</button>
          </form>
        </div>
        <div className="cd-label">
          Your classes
        </div>
        {classes.map((item) => {
          const active = item.name === selectedClass;
          return (
            <a
              aria-current={active ? "true" : undefined}
              className={`cd-item${active ? " active" : ""}`}
              data-class-name={item.name}
              href="#"
              key={item.name}
            >
              <span aria-hidden="true" className="cd-dot" />
              <span className="cd-name">{item.name}</span>
              <span className="cd-course-code">{item.code}</span>
              {active && <span aria-hidden="true" className="cd-check">✓</span>}
            </a>
          );
        })}
      </div>
    </div>
    <nav aria-label="Class navigation" className="nav">
      <div className="nav-label">
{"Workspace"}
      </div>
      <a aria-current="page" className="nav-item active" data-view="home" href="/">
        <span className="nav-ico">
          <svg viewBox="0 0 24 24">
            <path d="M3.5 10.5 12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5a1.5 1.5 0 0 1-1.5-1.5v-9Z" />
          </svg>
        </span>
{"\n        Home\n      "}
      </a>
      <a className="nav-item" data-view="library" href="/library">
        <span className="nav-ico">
          <svg viewBox="0 0 24 24">
            <path d="M4.5 19.5A2.5 2.5 0 0 1 7 17h13" />
            <path d="M7 2.5h13v19H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5Z" />
          </svg>
        </span>
{"\n        Library\n      "}
      </a>
      <a className="nav-item" data-view="deadlines" href="/deadlines">
        <span className="nav-ico">
          <svg viewBox="0 0 24 24">
            <rect height="16" rx="2.5" width="17" x="3.5" y="4.5" />
            <path d="M8 2.5v4M16 2.5v4M3.5 10h17" />
          </svg>
        </span>
{"\n        Deadlines\n      "}
      </a>
      <a className="nav-item" data-view="activity" href="/activity">
        <span className="nav-ico">
          <svg viewBox="0 0 24 24">
            <path d="M20.5 14.5a2 2 0 0 1-2 2H8l-4.5 4v-16a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10Z" />
          </svg>
        </span>
{"\n        Activity\n      "}
      </a>
      <a className="nav-item" data-view="members" href="/members">
        <span className="nav-ico">
          <svg viewBox="0 0 24 24">
            <path d="M16.5 20.5v-1.8a3.7 3.7 0 0 0-3.7-3.7H6.7A3.7 3.7 0 0 0 3 18.7v1.8" />
            <circle cx="9.75" cy="7.5" r="3.7" />
          </svg>
        </span>
{"\n        Members\n      "}
      </a>
    </nav>
    <div className="profile-wrap" style={{ position: "relative", marginTop: "auto" }}>
      <div className="profile" data-profile-toggle="" style={{ cursor: "pointer" }}>
        <div className="avatar">
{mark}
        </div>
        <div className="profile-copy">
          <div className="profile-name">
{name}
          </div>
          <div className="profile-role">
{role}
          </div>
        </div>
        <span aria-hidden="true" className="cp-chev">
          <svg viewBox="0 0 24 24">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </div>
      <div className="profile-dropdown" id="profile-dropdown">
        <div className="pd-header">
          <div className="avatar">
{mark}
          </div>
          <div>
            <div className="pd-name">
{name}
            </div>
            <div className="pd-role">
{role}
            </div>
            <div className="pd-email">
{email}
            </div>
          </div>
        </div>
        <div className="pd-divider" />
        <a className="pd-item" data-action="profile-settings" href="#">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c0 .68.41 1.29 1.04 1.54.15.06.31.09.47.09H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
          </svg>
{"\r\n        Settings\r\n      "}
        </a>
        <a className="pd-item" data-action="help" href="#">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
{"\r\n        Help & support\r\n      "}
        </a>
        <div className="pd-divider" />
        <a className="pd-item pd-danger" data-action="sign-out" href="#">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </svg>
{"\r\n        Sign out\r\n      "}
        </a>
      </div>
    </div>
    </aside>
  );
}
