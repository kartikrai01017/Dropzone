"use client";

import type { JSX } from "react";
import { useMemo, useState } from "react";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { BadgeCase, BadgePill } from "@/components/workspace/Badges";
import { badgeByKey } from "@/lib/workspace";

type RoleFilter = "all" | "admins" | "students";

export function MembersView(): JSX.Element {
  const data = useWorkspaceData();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");

  const members = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.members.filter((member) => {
      if (role === "admins" && member.role !== "admin") return false;
      if (role === "students" && member.role !== "student") return false;
      if (!q) return true;
      return `${member.name} ${member.detail}`.toLowerCase().includes(q);
    });
  }, [data.members, query, role]);

  return (
    <div className="active view" data-react-view="true" id="view-members">
      <header className="page-head">
        <div>
          <div className="eyebrow">
            <span className="spark" />
            {"Members"}
          </div>
          <h1>{"Members"}</h1>
          <div className="meta">
            <span><b>34</b> members</span>
            <span className="sep" />
            <span>2 admins</span>
            <span className="sep" />
            <span>32 students</span>
          </div>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" data-action="invite-members" type="button">
            <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            {"Invite members"}
          </button>
        </div>
      </header>
      <p className="subtitle">The people in this class, and the contributions they are recognized for.</p>

      <BadgeCase
        definitions={data.badgeDefinitions}
        hint={`${data.earnedBadges.length} earned · recognition stays inside this class.`}
        progress={data.badgeProgress}
        title={`${data.currentUserName}'s badge case`}
      />

      <div className="toolbar">
        <div className="search">
          <span className="search-ico">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
          </span>
          <input
            aria-label="Search members"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search classmates by name…"
            type="text"
            value={query}
          />
        </div>
        <div className="filters">
          <button className={`filter${role === "all" ? " active" : ""}`} onClick={() => setRole("all")} type="button"><span className="pip" />All</button>
          <button className={`filter${role === "admins" ? " active" : ""}`} onClick={() => setRole("admins")} type="button"><span className="pip" />Admins</button>
          <button className={`filter${role === "students" ? " active" : ""}`} onClick={() => setRole("students")} type="button"><span className="pip" />Students</button>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h3>{"Members"}</h3>
          <span className="hint">{members.length} shown · badges are not a ranking</span>
        </div>
        <div className="members">
          {members.length === 0 ? <div className="lib-empty">No members match that search.</div> : null}
          {members.map((member) => {
            const isMe = member.name === data.currentUserName || (data.currentUserName !== "Alex Rivera" && member.name === "Alex Rivera");
            const keys = data.memberBadges(member.name);
            return (
              <div className={`member member-rich${isMe ? " is-me" : ""}`} key={member.name}>
                <div className={`member-avatar ${member.role === "admin" ? "admin" : "student"}`}>{member.mark}</div>
                <div className="member-copy">
                  <div className="member-name">{member.name}{isMe ? <span className="member-you">you</span> : null}</div>
                  <div className="member-detail">{member.detail}</div>
                  <div className="member-badges">
                    {keys.length ? keys.slice(0, 4).map((key) => {
                      const badge = badgeByKey(key);
                      if (!badge) return null;
                      const progress = isMe ? data.badgeProgress[key] : { current: 1, target: 1, earned: true };
                      return <BadgePill badge={badge} key={key} progress={progress} />;
                    }) : <span className="member-no-badge">No badges yet</span>}
                    {keys.length > 4 ? <span className="member-more-badges">+{keys.length - 4}</span> : null}
                  </div>
                </div>
                <span className={`member-role${member.role === "admin" ? " admin" : ""}`}>
                  <span className="pip" />
                  {member.role === "admin" ? "Admin" : "Student"}
                </span>
                <button aria-label={`More actions for ${member.name}`} className="member-menu" data-action="member-menu" type="button">
                  <svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="12" cy="19" r="1.5" /></svg>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
