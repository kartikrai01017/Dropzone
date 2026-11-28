"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import {
  firstName,
  readProfile,
  TUTORIAL_KEY,
  TUTORIAL_PENDING_KEY,
  TUTORIAL_REPLAY_EVENT,
  TUTORIAL_START_EVENT,
  type OnboardingProfile,
} from "@/lib/onboarding-profile";

type TourStep = {
  selector: string;
  title: string;
  body: string;
  route?: string;
  key?: string;
};

type Rect = { x: number; y: number; width: number; height: number };

function buildTour(profile: OnboardingProfile): TourStep[] {
  const who = firstName(profile.name);
  const keys = profile.style === "keys";
  const steps: TourStep[] = [
    { selector: ".class-pill", title: `You're in, ${who}.`, body: "Everything here stays inside this class — files, dates, and people. Switch classes any time from this pill." },
  ];

  if (profile.start === "search") {
    steps.push({ selector: ".search-hero input, .toolbar .search input", route: "/", title: "Your first move", body: "Search the whole class in one place. Try a file name, a subject, or a topic.", key: keys ? "⌘ K" : undefined });
  } else if (profile.start === "library") {
    steps.push({ selector: '.nav-item[href="/library"]', title: "The whole shelf", body: "Library keeps every shared file together, grouped by subject. Open it from here." });
    steps.push({ selector: ".toolbar .search input", route: "/library", title: "Find without digging", body: "Type a title or subject and the list narrows as you type.", key: keys ? "⌘ K" : undefined });
  } else {
    steps.push({ selector: '.nav-item[href="/deadlines"]', title: "Start with the clock", body: "Deadlines are sorted by urgency, so the nearest one is always on top." });
    steps.push({ selector: ".dl-row", route: "/deadlines", title: "What's due, at a glance", body: "Each row shows the subject and the exact due time. Open one to see its context." });
  }

  if (profile.friction === "files") {
    steps.push({ selector: ".filter-icon", route: "/", title: "Cut through the pile", body: "More filters narrow files by date, subject, type, and who shared them.", key: keys ? "F" : undefined });
  } else if (profile.friction === "dates") {
    steps.push({ selector: '[data-action="deadline"]', route: "/deadlines", title: "Add the date before it sneaks up", body: "Give it a title, subject, and time. It joins the urgency list instantly.", key: keys ? "N" : undefined });
  } else if (profile.friction === "questions") {
    steps.push({ selector: '.nav-item[href="/activity"]', title: "Questions have a home", body: "Activity collects comments, annotations, and answers in one thread." });
    steps.push({ selector: ".feed-row", route: "/activity", title: "Answer where it was asked", body: "Open a row to jump straight to the file and the exact note." });
  } else {
    steps.push({ selector: '.nav-item[href="/members"]', title: "See your people", body: "Members shows everyone in the class and what they share." });
  }

  if (profile.goals.includes("find")) {
    steps.push({ selector: ".doc-row[data-document-id]", route: "/library", title: "Open it, mark it, ask it", body: "Open a file, select text in the viewer to highlight it, or ask a question in the margin." });
  }
  if (profile.goals.includes("share")) {
    steps.push({ selector: '[data-action="upload"]', route: "/library", title: "Share in three moves", body: "Pick a file, name it, choose a subject. It lands in this class library.", key: keys ? "U" : undefined });
  }
  if (profile.goals.includes("deadlines")) {
    steps.push({ selector: '[data-action="deadline"]', route: "/deadlines", title: "Keep your own dates", body: "Add a deadline and it appears for the whole class, right where everyone looks.", key: keys ? "N" : undefined });
  }
  if (profile.goals.includes("people") && profile.role === "instructor") {
    steps.push({ selector: '[data-action="invite-members"]', route: "/members", title: "Bring everyone in", body: "Share the four-digit class code. New members show up here.", key: keys ? "E" : undefined });
  }

  if (profile.role === "instructor") {
    steps.push({ selector: '[data-action="invite-members"]', route: "/members", title: "One code, whole class", body: "Copy the join code and send it out. That's the whole invitation flow.", key: keys ? "E" : undefined });
  } else if (profile.role === "ta") {
    steps.push({ selector: ".feed-row", route: "/activity", title: "Keep the thread moving", body: "Replies and annotations land on the exact file they came from." });
  }

  const seen = new Set<string>();
  const unique = steps.filter((step) => {
    const key = `${step.selector}::${step.route || "any"}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const limit = profile.familiarity === "regular" ? 4 : profile.familiarity === "tried" ? 6 : 9;
  const tour = unique.slice(0, Math.max(2, limit - 1));
  tour.push({
    selector: ".profile",
    title: `All yours, ${who}.`,
    body: keys ? "Press ? any time for every shortcut. Run the lap again from that sheet." : "Your name, role and class live here. Run the lap again from the ? sheet any time.",
    key: keys ? "?" : undefined,
  });
  return tour;
}

export function Tutorial() {
  const router = useRouter();
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const rectRef = useRef<Rect | null>(null);

  const start = useCallback((force = false) => {
    const profile = readProfile();
    if (!profile) return;
    let record: { completedAt?: string } | null = null;
    try { record = JSON.parse(localStorage.getItem(TUTORIAL_KEY) || "null"); } catch { /* ignore */ }
    if (!force && (!localStorage.getItem(TUTORIAL_PENDING_KEY) || record?.completedAt)) return;
    setSteps(buildTour(profile));
    setIndex(0);
    setActive(true);
  }, []);

  useEffect(() => {
    start();
    const onStart = () => start();
    const onReplay = () => start(true);
    window.addEventListener(TUTORIAL_START_EVENT, onStart);
    window.addEventListener(TUTORIAL_REPLAY_EVENT, onReplay);
    return () => {
      window.removeEventListener(TUTORIAL_START_EVENT, onStart);
      window.removeEventListener(TUTORIAL_REPLAY_EVENT, onReplay);
    };
  }, [start]);

  const finish = useCallback((skipped: boolean) => {
    try {
      localStorage.setItem(TUTORIAL_KEY, JSON.stringify({ completedAt: new Date().toISOString(), skipped, steps: steps.length }));
      localStorage.removeItem(TUTORIAL_PENDING_KEY);
    } catch { /* tour state is optional */ }
    setActive(false);
  }, [steps.length]);

  const advance = useCallback(() => {
    if (index >= steps.length - 1) finish(false);
    else setIndex(index + 1);
  }, [finish, index, steps.length]);

  // Follow the real control as the page scrolls, resizes, or changes route.
  useEffect(() => {
    if (!active || !steps.length) return;
    let frame = 0;
    let last = "";
    const tick = () => {
      const step = steps[index];
      const node = step ? document.querySelector<HTMLElement>(step.selector) : null;
      if (node) {
        const r = node.getBoundingClientRect();
        const next = `${r.x}|${r.y}|${r.width}|${r.height}`;
        if (next !== last) {
          last = next;
          const box = { x: r.x, y: r.y, width: r.width, height: r.height };
          rectRef.current = box;
          setRect(box);
        }
      } else if (rectRef.current) {
        rectRef.current = null;
        setRect(null);
        last = "";
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active, index, steps]);

  // Clicking the highlighted control counts as completing that stop.
  useEffect(() => {
    if (!active) return;
    const onClick = (event: MouseEvent) => {
      const step = steps[index];
      if (!step) return;
      const node = document.querySelector<HTMLElement>(step.selector);
      if (node && (node === event.target || node.contains(event.target as Node))) {
        window.setTimeout(() => advance(), 240);
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [active, advance, index, steps]);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); finish(true); return; }
      if (event.key === "ArrowRight") { event.preventDefault(); advance(); return; }
      if (event.key === "ArrowLeft") { event.preventDefault(); setIndex((current) => Math.max(0, current - 1)); return; }
      const target = event.target as HTMLElement | null;
      if (event.key === "Enter" && !target?.closest("button")) { event.preventDefault(); advance(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [active, advance, finish]);

  const step = steps[index];
  const currentRect = rect;
  const hasTarget = !!currentRect && (!step.route || step.route === pathname || !!document.querySelector(step.selector));
  const cut = hasTarget && currentRect ? {
    left: Math.max(6, currentRect.x - 8),
    top: Math.max(6, currentRect.y - 8),
    width: currentRect.width + 16,
    height: currentRect.height + 16,
  } : null;
  const vw = typeof window === "undefined" ? 1200 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardWidth = Math.min(328, vw - 24);
  const cardLeft = cut ? Math.min(Math.max(cut.left, 12), Math.max(12, vw - cardWidth - 12)) : Math.max(12, (vw - cardWidth) / 2);
  const cardTop = cut ? (cut.top > 250 ? Math.max(12, cut.top - 244) : Math.min(vh - 214, cut.top + cut.height + 18)) : Math.max(12, (vh - 220) / 2);
  const isLast = index === steps.length - 1;
  const needsRoute = !!step?.route && step.route !== pathname && !document.querySelector(step.selector);
  const cardStyle: CSSProperties = { left: cardLeft, top: cardTop, width: cardWidth };
  const cutStyle: CSSProperties = cut ? { left: cut.left, top: cut.top, width: cut.width, height: cut.height } : {};

  const progress = useMemo(() => steps.map((_, i) => <span className={i <= index ? "lit" : ""} key={i} />), [index, steps]);

  if (!active || !step) return null;

  return createPortal(
    <div className="dz-tour" role="dialog" aria-label="First lap">
      {cut && <div className="dz-tour-cut" style={cutStyle}><span className="dz-tour-pointer">↖</span></div>}
      <div className="dz-tour-card" style={cardStyle}>
        <div className="dz-tour-head">
          <span className="dz-tour-badge">{String(index + 1).padStart(2, "0")}</span>
          <span className="dz-tour-count">of {String(steps.length).padStart(2, "0")}</span>
          <button className="dz-tour-close" onClick={() => finish(true)} aria-label="Skip the lap">×</button>
        </div>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
        {step.key && <div className="dz-tour-key">Your move <kbd>{step.key}</kbd></div>}
        <div className="dz-tour-dots">{progress}</div>
        <div className="dz-tour-actions">
          <button className="dz-tour-skip" onClick={() => finish(true)}>Skip the lap</button>
          <button className="dz-tour-next" onClick={() => needsRoute && step.route ? router.push(step.route) : advance()}>
            {isLast ? "Done" : needsRoute ? "Take me there" : "Next"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
