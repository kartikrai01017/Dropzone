"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  firstName,
  ONBOARDING_KEY,
  readProfile,
  TUTORIAL_PENDING_KEY,
  TUTORIAL_START_EVENT,
  type FamiliarityId,
  type FrictionId,
  type GoalId,
  type OnboardingProfile,
  type RoleId,
  type StartId,
  type StyleId,
} from "@/lib/onboarding-profile";

type FlowStep = { route: string; title: string; hint: string; screen: string; hot: string };
type StageState = {
  name: string;
  role: RoleId | null;
  goals: GoalId[];
  friction: FrictionId | null;
  start: StartId | null;
  familiarity: FamiliarityId | null;
  className: string;
  style: StyleId | null;
};

const CLASSES = [
  { name: "Data Structures 201", code: "CS 201", tone: "coral" },
  { name: "Database Management", code: "CS 204", tone: "blue" },
  { name: "Computer Networks", code: "CS 306", tone: "violet" },
];

const ROLES: Array<{ id: RoleId; label: string; sub: string; icon: string; nav: string; accent: string; soft: string }> = [
  { id: "student", label: "Student", sub: "I'm here to learn", icon: "cap", nav: "home", accent: "#ff5a3c", soft: "#ffeae4" },
  { id: "instructor", label: "Instructor", sub: "I run the class", icon: "people", nav: "members", accent: "#3b82f6", soft: "#e5efff" },
  { id: "ta", label: "TA", sub: "I keep things moving", icon: "spark", nav: "activity", accent: "#16a34a", soft: "#e3f3e9" },
];

const GOALS: Array<{ id: GoalId; label: string; sub: string; icon: string }> = [
  { id: "find", label: "Find notes fast", sub: "PDFs, slides, anything", icon: "search" },
  { id: "share", label: "Share my files", sub: "Drop in a doc", icon: "upload" },
  { id: "deadlines", label: "Track deadlines", sub: "Never miss a date", icon: "calendar" },
  { id: "people", label: "Work with people", sub: "Classmates and team", icon: "people" },
];

const FRICTIONS: Array<{ id: FrictionId; label: string; sub: string; icon: string }> = [
  { id: "files", label: "Drowning in files", sub: "Too many PDFs, no order", icon: "file" },
  { id: "dates", label: "Dates sneak up", sub: "Deadlines appear late", icon: "calendar" },
  { id: "questions", label: "Questions get lost", sub: "Answers are hard to find", icon: "spark" },
  { id: "people", label: "Losing the thread", sub: "Who's in the class?", icon: "people" },
];

const STARTS: Array<{ id: StartId; label: string; sub: string; icon: string }> = [
  { id: "search", label: "Search first", sub: "Jump straight to a file", icon: "search" },
  { id: "library", label: "Browse the library", sub: "See everything at once", icon: "file" },
  { id: "deadlines", label: "Check what's due", sub: "Start with the clock", icon: "calendar" },
];

const FAMILIARITY: Array<{ id: FamiliarityId; label: string; sub: string; icon: string; depth: string }> = [
  { id: "new", label: "Brand new", sub: "Every corner, once", icon: "spark", depth: "Every stop" },
  { id: "tried", label: "I've poked around", sub: "Just the useful bits", icon: "search", depth: "The short loop" },
  { id: "regular", label: "I know my way", sub: "Skip the small stuff", icon: "key", depth: "Just the good bits" },
];

const STYLES: Array<{ id: StyleId; label: string; sub: string; icon: string }> = [
  { id: "keys", label: "Give me shortcuts", sub: "I like moving fast", icon: "key" },
  { id: "clicks", label: "I'll click around", sub: "Point at things for me", icon: "cursor" },
];

const QUESTIONS = [
  { eyebrow: "FIRST THINGS FIRST", title: "What should we call you?", hint: "We'll put your name on the door. It never leaves this browser." },
  { eyebrow: "YOUR ROLE", title: "Which hat are you wearing today?", hint: "Student, instructor, or TA — we'll move your usual corner up front." },
  { eyebrow: "YOUR MISSION", title: "What would make this worth opening?", hint: "Pick everything you'd actually use. Watch the cards light up as you choose." },
  { eyebrow: "THE FRICTION", title: "What slows you down right now?", hint: "One thing. We'll drop a pointer on it first." },
  { eyebrow: "YOUR FIRST MOVE", title: "Where do your hands go first?", hint: "We'll put this one step ahead of everything else." },
  { eyebrow: "YOUR EXPERIENCE", title: "How much of Dropzone have you seen?", hint: "This sets how many stops we make after here." },
  { eyebrow: "YOUR SPACE", title: "Which class are we making yours?", hint: "We'll open this one when you're done." },
  { eyebrow: "YOUR STYLE", title: "Keyboard or pointer?", hint: "We'll put that move on the cards." },
];

const TOTAL_QUESTIONS = QUESTIONS.length;
const FLOW_STEP = TOTAL_QUESTIONS + 1;

function initials(value: string) {
  const parts = value.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "AR";
  return (parts[0][0] + (parts[1]?.[0] || "")).toUpperCase();
}

function saveProfile(profile: OnboardingProfile) {
  try {
    localStorage.setItem(ONBOARDING_KEY, JSON.stringify(profile));
    localStorage.setItem("dropzone.selectedClass", JSON.stringify(profile.className));
    localStorage.setItem(TUTORIAL_PENDING_KEY, "1");
    window.dispatchEvent(new CustomEvent("dropzone:profile", { detail: profile }));
  } catch {
    /* personalization is optional when storage is unavailable */
  }
}

function buildFlow(profile: OnboardingProfile): FlowStep[] {
  const keys = profile.style === "keys";
  const who = firstName(profile.name);
  const steps: FlowStep[] = [];

  if (profile.start === "search") {
    steps.push({ route: "/", title: "Find it in a flash", hint: keys ? "⌘ K opens search — try “module 4”" : "Tap the search bar and type “module 4”", screen: "search", hot: "search" });
  } else if (profile.start === "library") {
    steps.push({ route: "/library", title: "See the whole shelf", hint: "Subjects grouped, newest first", screen: "library", hot: "grid" });
  } else {
    steps.push({ route: "/deadlines", title: "Check what's due", hint: "Urgency first, nothing buried", screen: "deadlines", hot: "date" });
  }

  if (profile.friction === "files") {
    steps.push({ route: "/", title: "Tame the file pile", hint: keys ? "F opens more filters" : "Use the sliders icon to narrow it down", screen: "library", hot: "grid" });
  }
  if (profile.goals.includes("find")) {
    steps.push({ route: "/documents/module-4-notes", title: "Open a file, make it yours", hint: "Highlight a line or ask a question in the margin", screen: "document", hot: "highlight" });
  }
  if (profile.goals.includes("share")) {
    steps.push({ route: "/library", title: "Drop in your notes", hint: keys ? "Press U to share a file" : "Hit “Share a file” in the top right", screen: "upload", hot: "upload" });
  }
  if (profile.goals.includes("deadlines") || profile.friction === "dates") {
    steps.push({ route: "/deadlines", title: "Add a date you can't miss", hint: keys ? "Press N for a new deadline" : "Use the “Add deadline” button", screen: "deadlines", hot: "add" });
  }
  if (profile.goals.includes("people") || profile.friction === "people" || profile.friction === "questions") {
    steps.push({ route: profile.role === "instructor" ? "/members" : "/activity", title: "Keep everyone in the loop", hint: profile.role === "instructor" ? "Invite with a four-digit class code" : "Pick up the conversation in Activity", screen: profile.role === "instructor" ? "members" : "activity", hot: "people" });
  }
  if (profile.role === "instructor") {
    steps.push({ route: "/members", title: "Bring your class in", hint: "One code, everyone joined", screen: "members", hot: "invite" });
  } else if (profile.role === "ta") {
    steps.push({ route: "/activity", title: "Stay on top of questions", hint: "Replies land right where the question was asked", screen: "activity", hot: "reply" });
  }

  steps.push({ route: "/", title: `${who}'s home base`, hint: `${profile.className} · ready when you are`, screen: "home", hot: "pill" });

  const seen = new Set<string>();
  const unique = steps.filter((step) => {
    const key = `${step.route}:${step.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const limit = profile.familiarity === "regular" ? 4 : profile.familiarity === "tried" ? 6 : 8;
  return unique.slice(0, limit);
}

function ObIcon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    file: <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 14h8M8 18h5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
    people: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20v-1.5A4.5 4.5 0 0 1 7 14h4a4.5 4.5 0 0 1 4.5 4.5V20M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.5a4.5 4.5 0 0 1 3.5 4.4V20" /></>,
    upload: <><path d="M12 16V4M6 10l6-6 6 6" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
    cap: <><path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z" /><path d="M7 11v5c0 1.7 2.2 3 5 3s5-1.3 5-3v-5M21.5 9v5" /></>,
    spark: <><path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" /><path d="m19 17 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z" /></>,
    key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l2 2M14.5 8.5l2 2" /></>,
    cursor: <><path d="m5 3 14 9-6.5 1.3L9 20 5 3Z" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    back: <><path d="M19 12H5M11 18l-6-6 6-6" /></>,
    check: <><path d="m5 12.5 4.5 4.5L19 7" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name] || paths.spark}
    </svg>
  );
}

function ObScreen({ screen, hot }: { screen: string; hot: string }) {
  const on = (name: string) => (hot === name ? "ob-hot" : "");
  if (screen === "search") {
    return (
      <div className="ob-screen">
        <div className={`ob-mini-search ${on("search")}`}><span className="ob-mini-ico"><ObIcon name="search" size={12} /></span><span>module 4</span><i className="ob-caret" /></div>
        <div className="ob-mini-results">
          <div className="ob-mini-row"><span className="ob-mini-file">PDF</span><b>Module 4 — Sorting</b><small>2 min ago</small></div>
          <div className="ob-mini-row"><span className="ob-mini-file note">NOTE</span><b>Module 4 notes</b><small>Yesterday</small></div>
          <div className="ob-mini-row"><span className="ob-mini-file slide">SLIDE</span><b>Week 8 slides</b><small>Tue</small></div>
        </div>
      </div>
    );
  }
  if (screen === "deadlines") {
    return (
      <div className="ob-screen">
        <div className="ob-mini-head"><b>Due soon</b><span className={`ob-mini-btn ${on("add")}`}>+ Add</span></div>
        <div className="ob-mini-row"><span className="ob-mini-date">28 <small>NOV</small></span><b>AOA assignment</b><small className={on("date") ? "ob-hot-text" : ""}>2 days</small></div>
        <div className="ob-mini-row"><span className="ob-mini-date">02 <small>DEC</small></span><b>DBMS lab report</b><small>6 days</small></div>
        <div className="ob-mini-row"><span className="ob-mini-date">07 <small>DEC</small></span><b>Quiz 3 revision</b><small>Next week</small></div>
      </div>
    );
  }
  if (screen === "upload") {
    return (
      <div className="ob-screen">
        <div className="ob-mini-head"><b>Share a file</b><span className={`ob-mini-btn primary ${on("upload")}`}>+ New</span></div>
        <div className="ob-mini-drop"><span className="ob-mini-plus">+</span><span>Drop a PDF, note, or slide</span></div>
        <div className="ob-mini-row"><span className="ob-mini-file">PDF</span><b>My lecture notes</b><small>Ready</small></div>
      </div>
    );
  }
  if (screen === "members" || screen === "activity") {
    return (
      <div className="ob-screen">
        <div className="ob-mini-head"><b>{screen === "members" ? "Your class" : "Activity"}</b><span className={`ob-mini-btn ${on("invite") || on("reply")}`}>{screen === "members" ? "Invite" : "Reply"}</span></div>
        {screen === "members" ? (
          <div className="ob-mini-people">
            {["AR", "PR", "AB", "ML", "+31"].map((tag, index) => <span className={`ob-mini-avatar ${on("people") && index === 0 ? "ob-hot" : ""}`} key={tag}>{tag}</span>)}
          </div>
        ) : (
          <div className="ob-mini-bubbles"><span className={on("people") ? "ob-hot" : ""}>Anyone have the Module 4 sheet?</span><span className="ob-reply">Got it — sharing now ✦</span></div>
        )}
      </div>
    );
  }
  if (screen === "document") {
    return (
      <div className="ob-screen">
        <div className="ob-mini-head"><b>Module 4 — Sorting</b><span className="ob-mini-dots">···</span></div>
        <div className="ob-mini-doc"><span /><span /><span className={`ob-mark ${on("highlight")}`} /><span /><span /></div>
        <div className="ob-mini-note">Ask a question here ↗</div>
      </div>
    );
  }
  return (
    <div className="ob-screen">
      <div className={`ob-mini-pill ${on("pill")}`}><span className="ob-mini-dot" />My class</div>
      <div className="ob-mini-grid">
        {[0, 1, 2, 3, 4, 5].map((item) => <span className={hot === "grid" && item === 1 ? "ob-hot" : ""} key={item} />)}
      </div>
    </div>
  );
}

function ObStage({ step, state }: { step: number; state: StageState }) {
  if (step === 0) {
    return (
      <div className="ob-hero-art" aria-hidden="true">
        <div className="ob-ring ob-ring-a" /><div className="ob-ring ob-ring-b" />
        <div className="ob-sheet ob-sheet-back" /><div className="ob-sheet ob-sheet-mid" />
        <div className="ob-sheet ob-sheet-front">
          <span className="ob-sheet-tab">DROPZONE</span>
          <span className="ob-sheet-line" /><span className="ob-sheet-line short" />
          <span className="ob-sheet-chip">PDF</span><span className="ob-sheet-chip note">NOTE</span>
        </div>
        <span className="ob-float ob-float-a">✦</span><span className="ob-float ob-float-b">⌘ K</span><span className="ob-float ob-float-c">↥</span>
      </div>
    );
  }
  if (step === 1) {
    return (
      <div className="ob-name-art">
        <div className="ob-big-avatar">{initials(state.name)}</div>
        <div className="ob-name-copy"><span>Hey there,</span><strong>{state.name.trim() || "your name here"}</strong><small>let's set this up together</small></div>
        <span className="ob-name-spark">✳</span>
      </div>
    );
  }
  if (step === 2) {
    const highlight = ROLES.find((item) => item.id === state.role)?.nav || "home";
    return (
      <div className="ob-app-mini">
        <div className="ob-mini-side">
          <span className="ob-mini-logo">D</span>
          {["home", "library", "deadlines", "activity", "members"].map((nav) => <span className={`ob-mini-nav ${nav === highlight ? "lit" : ""}`} key={nav} />)}
        </div>
        <div className="ob-mini-canvas">
          <div className="ob-mini-header"><span /><span /><span /></div>
          <div className="ob-mini-tiles"><i /><i /><i /><i /></div>
          <div className={`ob-mini-role-label ${state.role ? "show" : ""}`}>{ROLES.find((item) => item.id === state.role)?.label || "Pick a role"}</div>
        </div>
      </div>
    );
  }
  if (step === 3) {
    return (
      <div className="ob-goal-art">
        {GOALS.map((goal, index) => (
          <div className={`ob-goal-tile ${state.goals.includes(goal.id) ? "picked" : ""}`} style={{ "--i": index } as CSSProperties} key={goal.id}>
            <span className="ob-goal-ico"><ObIcon name={goal.icon} size={20} /></span>
            <b>{goal.label}</b>
            {state.goals.includes(goal.id) && <span className="ob-goal-check"><ObIcon name="check" size={12} /></span>}
          </div>
        ))}
      </div>
    );
  }
  if (step === 4) {
    const picked = FRICTIONS.find((item) => item.id === state.friction);
    return (
      <div className="ob-friction-art">
        <div className="ob-friction-stack">
          {FRICTIONS.map((item, index) => (
            <div className={`ob-friction-row ${state.friction === item.id ? "stuck" : ""}`} style={{ "--i": index } as CSSProperties} key={item.id}>
              <span className="ob-friction-ico"><ObIcon name={item.icon} size={15} /></span><b>{item.label}</b>
              {state.friction === item.id && <span className="ob-friction-stamp">FIX THIS</span>}
            </div>
          ))}
        </div>
        <div className="ob-friction-note">{picked ? "First stop ✦" : "One thing is enough"}</div>
      </div>
    );
  }
  if (step === 5) {
    const screen = state.start === "library" ? "home" : state.start || "search";
    return <div className="ob-stage-screen"><ObScreen screen={screen} hot={state.start === "library" ? "grid" : "search"} /><div className="ob-stage-caption">{state.start ? "This opens first" : "Tap one to preview"}</div></div>;
  }
  if (step === 6) {
    const depth = FAMILIARITY.find((item) => item.id === state.familiarity)?.depth || "Pick a pace";
    return (
      <div className="ob-familiar-art">
        <div className="ob-dial">
          <div className="ob-dial-ring" />
          <div className={`ob-dial-needle level-${state.familiarity || "none"}`} />
          <div className="ob-dial-core"><b>{state.familiarity ? depth.split(" ")[0] : "?"}</b><small>stops</small></div>
        </div>
        <div className="ob-dial-labels">
          {FAMILIARITY.map((item) => <span className={state.familiarity === item.id ? "lit" : ""} key={item.id}>{item.depth}</span>)}
        </div>
      </div>
    );
  }
  if (step === 7) {
    return (
      <div className="ob-class-art">
        <div className="ob-class-stack">
          {CLASSES.map((item) => <div className={`ob-class-card tone-${item.tone} ${item.name === state.className ? "front" : ""}`} key={item.name}><span className="ob-mini-dot" /><b>{item.name}</b><small>{item.code}</small></div>)}
        </div>
        <div className="ob-class-note"><ObIcon name="spark" size={14} /> {(CLASSES.find((item) => item.name === state.className) || CLASSES[0]).code} · your workspace</div>
      </div>
    );
  }
  return (
    <div className="ob-style-art">
      <div className={`ob-style-demo ${state.style === "keys" ? "lit" : ""}`}><span className="ob-keycap">⌘</span><span className="ob-keycap">K</span><small>open anything</small></div>
      <div className={`ob-style-demo ${state.style === "clicks" ? "lit" : ""}`}><span className="ob-cursor"><ObIcon name="cursor" size={20} /></span><small>follow the pointers</small></div>
    </div>
  );
}

export function Onboarding() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [role, setRole] = useState<RoleId | null>(null);
  const [goals, setGoals] = useState<GoalId[]>([]);
  const [friction, setFriction] = useState<FrictionId | null>(null);
  const [start, setStart] = useState<StartId | null>(null);
  const [familiarity, setFamiliarity] = useState<FamiliarityId | null>(null);
  const [className, setClassName] = useState(CLASSES[0].name);
  const [style, setStyle] = useState<StyleId | null>(null);

  useEffect(() => {
    try {
      if (!readProfile()) setActive(true);
    } catch {
      setActive(true);
    }
  }, []);

  useEffect(() => {
    if (!active) return;
    document.body.dataset.onboarding = "true";
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      delete document.body.dataset.onboarding;
      document.body.style.overflow = previous;
    };
  }, [active]);

  useEffect(() => {
    if (!active || step === 1) return;
    rootRef.current?.querySelector<HTMLElement>(".ob-next:not(:disabled)")?.focus();
  }, [active, step]);

  const draft = useCallback((): OnboardingProfile => ({
    name: name.trim() || "Alex Rivera",
    role: role || "student",
    goals,
    friction: friction || "files",
    start: start || "search",
    familiarity: familiarity || "new",
    className,
    style: style || "clicks",
  }), [name, role, goals, friction, start, familiarity, className, style]);

  const profile = useMemo(draft, [draft]);
  const flow = useMemo(() => buildFlow(profile), [profile]);
  const stageState: StageState = { name, role, goals, friction, start, familiarity, className, style };

  const canNext = step === 0 || step === 1 || step === 7 ||
    (step === 2 && !!role) || (step === 3 && goals.length > 0) || (step === 4 && !!friction) ||
    (step === 5 && !!start) || (step === 6 && !!familiarity) || (step === 8 && !!style);

  const finish = useCallback((target: string) => {
    const done: OnboardingProfile = { ...draft(), finishedAt: new Date().toISOString() };
    saveProfile(done);
    setActive(false);
    window.dispatchEvent(new Event(TUTORIAL_START_EVENT));
    router.push(target || flow[0].route);
  }, [draft, flow, router]);

  const toggleGoal = (id: GoalId) => setGoals((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const handleNameKey = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && canNext) setStep((current) => current + 1);
  };
  const accent = ROLES.find((item) => item.id === role) || ROLES[0];

  if (!active) return null;

  const question = QUESTIONS[step - 1];
  const choice = (item: { id: string; label: string; sub: string; icon: string }, index: number, picked: boolean, select: () => void, extra = "") => (
    <button className={`ob-choice ${extra} ${picked ? "picked" : ""}`} style={{ "--i": index } as CSSProperties} onClick={select} type="button" aria-pressed={picked} key={item.id}>
      <span className="ob-choice-ico"><ObIcon name={item.icon} size={20} /></span>
      <b>{item.label}</b><small>{item.sub}</small>
      <span className="ob-choice-check"><ObIcon name="check" size={12} /></span>
    </button>
  );

  const answer = step === 1 ? (
    <div className="ob-answers ob-answers-name">
      <label className="ob-input-wrap"><span>Your name</span><input autoFocus value={name} onChange={(event) => setName(event.target.value)} onKeyDown={handleNameKey} placeholder="e.g. Sam Patel" maxLength={40} /></label>
      <p className="ob-inline-hint">We'll use this in your greeting and profile.</p>
    </div>
  ) : step === 2 ? (
    <div className="ob-answers ob-answers-role">{ROLES.map((item, index) => choice(item, index, role === item.id, () => setRole(item.id)))}</div>
  ) : step === 3 ? (
    <div className="ob-answers ob-answers-grid">{GOALS.map((item, index) => choice(item, index, goals.includes(item.id), () => toggleGoal(item.id), "compact"))}</div>
  ) : step === 4 ? (
    <div className="ob-answers ob-answers-grid">{FRICTIONS.map((item, index) => choice(item, index, friction === item.id, () => setFriction(item.id), "compact"))}</div>
  ) : step === 5 ? (
    <div className="ob-answers ob-answers-role">{STARTS.map((item, index) => choice(item, index, start === item.id, () => setStart(item.id)))}</div>
  ) : step === 6 ? (
    <div className="ob-answers ob-answers-role">{FAMILIARITY.map((item, index) => choice(item, index, familiarity === item.id, () => setFamiliarity(item.id)))}</div>
  ) : step === 7 ? (
    <div className="ob-answers ob-answers-class">
      {CLASSES.map((item, index) => (
        <button className={`ob-choice class-choice tone-${item.tone} ${className === item.name ? "picked" : ""}`} style={{ "--i": index } as CSSProperties} onClick={() => setClassName(item.name)} type="button" key={item.name}>
          <span className="ob-mini-dot" /><b>{item.name}</b><small>{item.code}</small>
          <span className="ob-choice-check"><ObIcon name="check" size={12} /></span>
        </button>
      ))}
    </div>
  ) : (
    <div className="ob-answers ob-answers-role">{STYLES.map((item, index) => choice(item, index, style === item.id, () => setStyle(item.id)))}</div>
  );

  return (
    <div className="ob-root" ref={rootRef} role="dialog" aria-modal="true" aria-label="Set up your workspace" style={{ "--ob-accent": accent.accent, "--ob-accent-soft": accent.soft } as CSSProperties}>
      <div className="ob-bg" aria-hidden="true"><span /><span /><span /></div>
      <div className="ob-wipe" key={`wipe-${step}`} aria-hidden="true" />
      {step > 0 && step < FLOW_STEP && <div className="ob-step-burst" key={`burst-${step}`} aria-hidden="true">{Array.from({ length: 9 }, (_, index) => <i style={{ "--i": index } as CSSProperties} key={index} />)}</div>}

      <header className="ob-top">
        <div className="ob-brand"><span className="ob-brand-mark">D</span><b>Dropzone</b><span className="ob-brand-sub">/ your corner</span></div>
        <button className="ob-skip" type="button" onClick={() => finish("/")}>Skip for now <ObIcon name="arrow" size={14} /></button>
      </header>

      {step > 0 && step < FLOW_STEP && (
        <div
          className="ob-progress"
          aria-label={`Question ${step} of ${TOTAL_QUESTIONS}`}
          style={{ "--p": (step - 1) / (TOTAL_QUESTIONS - 1) } as CSSProperties}
        >
          {Array.from({ length: TOTAL_QUESTIONS }, (_, index) => <span className={index < step ? "filled" : ""} key={index} />)}
          <small>{step} / {TOTAL_QUESTIONS}</small>
          <i className="ob-marker" aria-hidden="true">✦</i>
        </div>
      )}

      <main className="ob-main">
        {step === 0 ? (
          <div className="ob-panel ob-welcome" key="welcome">
            <div className="ob-copy">
              <span className="ob-pill">A FRESH DESK</span>
              <h1>Eight picks. One desk that <em>fits.</em></h1>
              <p>Name the room, pick your corner, choose what you came for. The cards move as you choose — then we'll point out the real buttons before you touch anything.</p>
              <div className="ob-welcome-meta"><span>8 picks</span><i /><span>about a minute</span><i /><span>a short lap first</span></div>
              <button className="ob-next" type="button" onClick={() => setStep(1)}>Set the desk <ObIcon name="arrow" size={17} /></button>
            </div>
            <div className="ob-stage"><ObStage step={0} state={stageState} /></div>
          </div>
        ) : step === FLOW_STEP ? (
          <div className="ob-panel ob-flow" key="flow">
            <div className="ob-flow-copy">
              <span className="ob-pill">{firstName(profile.name).toUpperCase()}'S DESK</span>
              <h1>Here's the path, {firstName(profile.name)}.</h1>
              <p>Every stop came from your picks. We'll open the real app and point at each one before you go.</p>
              <div className="ob-flow-summary">
                <span><b>{profile.role === "ta" ? "TA" : profile.role[0].toUpperCase() + profile.role.slice(1)}</b> role</span>
                <span><b>{profile.goals.length}</b> goals</span>
                <span><b>{FAMILIARITY.find((item) => item.id === profile.familiarity)?.depth || "Every stop"}</b></span>
                <span><b>{profile.style === "keys" ? "Keys" : "Clicks"}</b> style</span>
              </div>
              <button className="ob-next big" type="button" onClick={() => finish(flow[0].route)}>Take the first step <ObIcon name="arrow" size={18} /></button>
              <button className="ob-back-inline" type="button" onClick={() => setStep(FLOW_STEP - 1)}><ObIcon name="back" size={14} /> Change my picks</button>
            </div>
            <div className="ob-flow-board">
              <div className="ob-flow-line" aria-hidden="true" />
              {flow.map((item, index) => (
                <div className="ob-flow-card" style={{ "--i": index } as CSSProperties} key={`${item.route}-${item.title}`}>
                  <span className="ob-flow-num">{String(index + 1).padStart(2, "0")}</span>
                  <ObScreen screen={item.screen} hot={item.hot} />
                  <div className="ob-flow-text"><b>{item.title}</b><small>{item.hint}</small></div>
                  <span className="ob-flow-route">{item.route}</span>
                </div>
              ))}
              <div className="ob-confetti" aria-hidden="true">
                {Array.from({ length: 22 }, (_, index) => <i style={{ "--i": index, "--x": `${4 + index * 4.2}%`, "--rot": `${(index % 2 ? 1 : -1) * (30 + index * 9)}deg` } as CSSProperties} key={index} />)}
              </div>
            </div>
          </div>
        ) : (
          <div className="ob-panel ob-question" key={`q${step}`}>
            <div className="ob-copy">
              <span className="ob-pill">{question.eyebrow}</span>
              <h1>{question.title}</h1>
              <p>{question.hint}</p>
              {answer}
            </div>
            <div className="ob-stage"><ObStage step={step} state={stageState} /></div>
          </div>
        )}
      </main>

      {step > 0 && step < FLOW_STEP && (
        <footer className="ob-foot">
          <button className="ob-back" type="button" onClick={() => setStep((current) => current - 1)}><ObIcon name="back" size={15} /> Back</button>
          <button className="ob-next" type="button" disabled={!canNext} onClick={() => setStep((current) => current + 1)}>{step === TOTAL_QUESTIONS ? "See the path" : "Continue"} <ObIcon name="arrow" size={17} /></button>
        </footer>
      )}
    </div>
  );
}
