"use client";

import type { JSX } from "react";
import type { BadgeDefinition, BadgeProgress } from "@/lib/workspace";

export function BadgePill({ badge, progress }: { badge: BadgeDefinition; progress?: BadgeProgress }): JSX.Element {
  const earned = progress?.earned ?? false;
  return (
    <span
      className={`badge-pill ${badge.level}${earned ? " earned" : " pending"}`}
      title={`${badge.name}: ${earned ? badge.description : badge.criteria}`}
    >
      <span className="badge-pill-ico" aria-hidden="true">{badge.icon}</span>
      <span>{badge.name}</span>
    </span>
  );
}

export function BadgeCase({
  definitions,
  progress,
  title = "Your badge case",
  hint,
}: {
  definitions: BadgeDefinition[];
  progress: Record<string, BadgeProgress>;
  title?: string;
  hint?: string;
}): JSX.Element {
  const earnedCount = definitions.filter((badge) => progress[badge.key]?.earned).length;
  return (
    <section className="badge-case">
      <div className="badge-case-head">
        <div>
          <h3>{title}</h3>
          <p>{hint || "Recognition for helping, sharing and making the class easier to navigate."}</p>
        </div>
        <span className="badge-case-count">{earnedCount} of {definitions.length}</span>
      </div>
      <div className="badge-grid">
        {definitions.map((badge) => {
          const item = progress[badge.key] || { current: 0, target: badge.target, earned: false };
          const percent = Math.min(100, Math.round((item.current / Math.max(1, item.target)) * 100));
          return (
            <article className={`badge-item${item.earned ? " earned" : ""}`} key={badge.key}>
              <div className={`badge-ico ${badge.level}`} aria-hidden="true">{badge.icon}</div>
              <div className="badge-meta">
                <div className="badge-name-row">
                  <strong>{badge.name}</strong>
                  <span className={`badge-level ${badge.level}`}>{badge.level}</span>
                </div>
                <p>{item.earned ? badge.description : badge.criteria}</p>
                <div className="badge-progress" aria-label={`${badge.name} progress`}>
                  <span style={{ width: `${percent}%` }} />
                </div>
                <small>{item.earned ? "Earned" : `${Math.min(item.current, item.target)} of ${item.target}`}</small>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
