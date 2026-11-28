"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

type Heat = "hot" | "warm" | "cold";

type Target = {
  id: string;
  selector: string;
  title: string | ((el: HTMLElement) => string);
  /** Links this surface to a keyboard shortcut in the actions registry. */
  action?: string;
  /** How often this control is used by default. Drives the tooltip delay. */
  heat?: Heat;
};

type Shortcut = {
  id: string;
  specs: string[];
  title: string;
  group: string;
  run: () => void;
  /** Only list this shortcut in the cheat sheet when the control is on the page. */
  when?: string;
};

type UsageEntry = { count: number; last: number };
type UsageMap = Record<string, UsageEntry>;

const USAGE_KEY = "dropzone.uiUsage";
const TOOLTIP_ID = "dz-tooltip";
const MIN_DELAY = 120;
const MAX_DELAY = 760;

/** Tolerance window used by the adaptive delay calculation. */
const RECENT_MS = 10 * 60 * 1000;

const BASE_FAMILIARITY: Record<Heat, number> = { hot: 0.85, warm: 0.55, cold: 0.16 };

const KEY_LABELS: Record<string, string> = {
  mod: "Ctrl",
  shift: "Shift",
  alt: "Alt",
  enter: "↵",
  esc: "Esc",
  space: "Space",
  backspace: "⌫",
  delete: "Del",
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
  tab: "Tab",
};

function readUsage(): UsageMap {
  try {
    return (JSON.parse(localStorage.getItem(USAGE_KEY) || "{}") || {}) as UsageMap;
  } catch {
    return {};
  }
}

function writeUsage(next: UsageMap) {
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage is optional */
  }
}

function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  const tag = el.tagName.toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable;
}

function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /mac|iphone|ipad|ipod/i.test(navigator.userAgent);
}

function specToTokens(spec: string, isMac: boolean): string[] {
  const tokenize = (part: string) =>
    part.split("+").map((piece) => {
      if (piece === "mod") return isMac ? "⌘" : "Ctrl";
      if (piece === "shift") return isMac ? "⇧" : "Shift";
      if (piece === "alt") return isMac ? "⌥" : "Alt";
      return KEY_LABELS[piece] ?? (piece.length === 1 ? piece.toUpperCase() : piece[0].toUpperCase() + piece.slice(1));
    });

  if (spec.includes(" ")) {
    const tokens: string[] = [];
    spec.split(" ").forEach((part, index) => {
      if (index) tokens.push("then");
      tokens.push(...tokenize(part));
    });
    return tokens;
  }
  return tokenize(spec);
}

function matchSpec(spec: string, event: KeyboardEvent): boolean {
  if (spec.includes(" ")) return false;
  const parts = spec.split("+");
  const key = parts.pop();
  if (!key) return false;

  const needsMod = parts.includes("mod");
  const needsAlt = parts.includes("alt");
  const needsShift = parts.includes("shift");
  const hasMod = event.metaKey || event.ctrlKey;

  if (needsMod !== hasMod) return false;
  if (needsAlt !== !!event.altKey) return false;
  if (needsShift && !event.shiftKey) return false;
  if (!needsShift && event.shiftKey && key.length === 1 && spec !== "?") return false;

  const pressed = event.key.length === 1 ? event.key.toLowerCase() : event.key.toLowerCase();
  if (/^[0-9]$/.test(key)) {
    return event.code === `Digit${key}` || pressed === key;
  }
  return pressed === key.toLowerCase();
}

function closeFloatingPanels() {
  // WorkspaceShell owns the panels and animates them closed.
  window.dispatchEvent(new Event("dropzone:close-menus"));
}

const NAV_CHORD: Record<string, string> = {
  h: "go-home",
  l: "go-library",
  d: "go-deadlines",
  a: "go-activity",
  m: "go-members",
};

const TARGETS: Target[] = [
  /* ---------- Shortcuts worth discovering ---------- */
  {
    id: "class-switch",
    selector: "[data-class-toggle]",
    title: "Switch class",
    action: "switch-class",
    heat: "warm",
  },
  {
    id: "search",
    selector: ".search-hero, .toolbar .search",
    title: "Search",
    action: "search",
    heat: "hot",
  },
  {
    id: "share-file",
    selector: '[data-action="upload"]',
    title: "Share a file",
    action: "upload",
    heat: "hot",
  },
  {
    id: "add-deadline",
    selector: '[data-action="deadline"], .viewer-actions .btn-primary',
    title: "Add a deadline",
    action: "new-deadline",
    heat: "warm",
  },
  {
    id: "sort",
    selector: ".sort",
    title: "Change sort order",
    action: "sort",
    heat: "warm",
  },

  /* ---------- Icon-only controls ---------- */
  {
    id: "more-filters",
    selector: "[data-filter-toggle]",
    title: "More filters",
    action: "more-filters",
    heat: "cold",
  },
  {
    id: "document-menu",
    selector: ".doc-row-menu",
    title: "Document actions",
    heat: "cold",
  },
  {
    id: "member-menu",
    selector: ".member-menu",
    title: "Member actions",
    heat: "cold",
  },
  {
    id: "viewer-back",
    selector: ".viewer-back",
    title: "Go back",
    action: "back",
    heat: "warm",
  },
];

const ALL_SELECTORS = TARGETS.map((target) => target.selector).join(",");

function findTarget(start: Element | null): { el: HTMLElement; def: Target } | null {
  if (!start) return null;
  const candidate = start.closest<HTMLElement>(ALL_SELECTORS);
  if (!candidate) return null;
  const def = TARGETS.find((target) => candidate.matches(target.selector));
  return def ? { el: candidate, def } : null;
}

function computeDelay(def: Target, usage: UsageMap): number {
  const base = BASE_FAMILIARITY[def.heat ?? "warm"];
  const entry = usage[def.id];
  const count = entry?.count ?? 0;
  const boost = (Math.log1p(count) / Math.log(13)) * 0.4;
  const recent = entry && Date.now() - entry.last < RECENT_MS ? 0.1 : 0;
  const familiarity = Math.min(1, base + boost + recent);
  return Math.round(MIN_DELAY + (MAX_DELAY - MIN_DELAY) * familiarity);
}

type TipState = {
  label: string;
  spec?: string;
  el: HTMLElement;
  rect: DOMRect;
};

const SHEET_GROUPS = ["Search", "Go to", "Create", "Actions", "Filter", "Document"];

export function HoverSystem() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const [tip, setTip] = useState<TipState | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const usageRef = useRef<UsageMap>({});
  const activeElRef = useRef<HTMLElement | null>(null);
  const showTimer = useRef<number | undefined>(undefined);
  const hideTimer = useRef<number | undefined>(undefined);

  const bumpUsage = useCallback((id: string) => {
    const next = readUsage();
    const entry = next[id] ?? { count: 0, last: 0 };
    next[id] = { count: entry.count + 1, last: Date.now() };
    writeUsage(next);
    usageRef.current = next;
  }, []);

  const actions = useMemo<Shortcut[]>(() => {
    const click = (selector: string) => document.querySelector<HTMLElement>(selector)?.click();
    const focusSearch = () => {
      const input = document.querySelector<HTMLInputElement>(".search-hero input, .toolbar .search input");
      input?.focus();
      input?.select?.();
    };
    const clickFilter = (index: number) => {
      const buttons = Array.from(document.querySelectorAll<HTMLElement>(".main .filters .filter"));
      buttons[index]?.click();
    };

    return [
      { id: "search", specs: ["mod+k", "/"], title: "Search the current page", group: "Search", when: ".search-hero input, .toolbar .search input", run: focusSearch },
      { id: "go-home", specs: ["g h"], title: "Go to Home", group: "Go to", run: () => click('.nav-item[href="/"]') },
      { id: "go-library", specs: ["g l"], title: "Go to Library", group: "Go to", run: () => click('.nav-item[href="/library"]') },
      { id: "go-deadlines", specs: ["g d"], title: "Go to Deadlines", group: "Go to", run: () => click('.nav-item[href="/deadlines"]') },
      { id: "go-activity", specs: ["g a"], title: "Go to Activity", group: "Go to", run: () => click('.nav-item[href="/activity"]') },
      { id: "go-members", specs: ["g m"], title: "Go to Members", group: "Go to", run: () => click('.nav-item[href="/members"]') },
      { id: "upload", specs: ["u"], title: "Share a file", group: "Create", when: '[data-action="upload"]', run: () => click('[data-action="upload"]') },
      { id: "new-deadline", specs: ["n"], title: "Add a deadline", group: "Create", when: '[data-action="deadline"], .viewer-actions .btn-primary', run: () => click('[data-action="deadline"], .viewer-actions .btn-primary') },
      { id: "create-class", specs: ["c"], title: "Create a class", group: "Create", run: () => click('[data-action="create-class"]') },
      { id: "join-class", specs: ["j"], title: "Join a class", group: "Create", run: () => click('[data-action="join-class"]') },
      { id: "switch-class", specs: ["s"], title: "Switch class", group: "Actions", run: () => click("[data-class-toggle]") },
      { id: "profile", specs: ["p"], title: "Open your profile menu", group: "Actions", run: () => click("[data-profile-toggle]") },
      { id: "invite", specs: ["e"], title: "Invite members", group: "Actions", when: '[data-action="invite-members"]', run: () => click('[data-action="invite-members"]') },
      { id: "sort", specs: ["o"], title: "Cycle the sort order", group: "Actions", when: ".sort", run: () => click(".sort") },
      { id: "more-filters", specs: ["f"], title: "Open more filters", group: "Filter", when: "[data-filter-toggle]", run: () => click("[data-filter-toggle]") },
      { id: "filter-1", specs: ["alt+1"], title: "Filter: option 1", group: "Filter", when: ".main .filters .filter:nth-of-type(1)", run: () => clickFilter(0) },
      { id: "filter-2", specs: ["alt+2"], title: "Filter: option 2", group: "Filter", when: ".main .filters .filter:nth-of-type(2)", run: () => clickFilter(1) },
      { id: "filter-3", specs: ["alt+3"], title: "Filter: option 3", group: "Filter", when: ".main .filters .filter:nth-of-type(3)", run: () => clickFilter(2) },
      { id: "filter-4", specs: ["alt+4"], title: "Filter: option 4", group: "Filter", when: ".main .filters .filter:nth-of-type(4)", run: () => clickFilter(3) },
      { id: "back", specs: ["backspace"], title: "Go back", group: "Document", when: ".viewer-back", run: () => window.history.back() },
      { id: "mark-important", specs: ["i"], title: "Mark important", group: "Document", when: ".viewer-header .viewer-secondary", run: () => click(".viewer-header .viewer-secondary") },
      { id: "shortcut-help", specs: ["?"], title: "Keyboard shortcuts", group: "Help", run: () => setSheetOpen(true) },
    ];
  }, []);

  const shortcutsById = useMemo(() => new Map(actions.map((action) => [action.id, action])), [actions]);

  const runAction = useCallback(
    (id: string) => {
      const action = shortcutsById.get(id);
      if (!action) return;
      action.run();
      const def = TARGETS.find((target) => target.action === id);
      if (def) bumpUsage(def.id);
      setTip(null);
      activeElRef.current = null;
    },
    [bumpUsage, shortcutsById],
  );

  useEffect(() => {
    setMounted(true);
    setIsMac(isMacPlatform());
    usageRef.current = readUsage();
  }, []);

  // Keep the tooltip anchored while the page scrolls or resizes.
  useEffect(() => {
    if (!tip) return;
    const reposition = () => {
      if (!tip.el.isConnected) {
        setTip(null);
        return;
      }
      const rect = tip.el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) {
        setTip(null);
        return;
      }
      setTip((current) => (current ? { ...current, rect } : current));
    };
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [tip]);

  // Clear stale help when the route changes.
  useEffect(() => {
    setTip(null);
    activeElRef.current = null;
  }, [pathname]);

  // Describe the hovered/focused control for assistive tech while the tip is up.
  const describedEl = tip?.el ?? null;
  useEffect(() => {
    if (!describedEl) return;
    describedEl.setAttribute("aria-describedby", TOOLTIP_ID);
    return () => describedEl.removeAttribute("aria-describedby");
  }, [describedEl]);

  const scheduleShow = useCallback(
    (el: HTMLElement, def: Target, immediate = false) => {
      if (document.querySelector(".dz-tour")) return;
      if (activeElRef.current !== el) {
        activeElRef.current = el;
        setTip(null);
      }
      window.clearTimeout(showTimer.current);
      window.clearTimeout(hideTimer.current);

      const delay = immediate ? 0 : computeDelay(def, usageRef.current);
      showTimer.current = window.setTimeout(() => {
        if (!el.isConnected) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width && !rect.height) return;
        setTip({
          label: typeof def.title === "function" ? def.title(el) : def.title,
          spec: def.action ? shortcutsById.get(def.action)?.specs[0] : undefined,
          el,
          rect,
        });
      }, delay);
    },
    [shortcutsById],
  );

  const scheduleHide = useCallback(() => {
    window.clearTimeout(showTimer.current);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      setTip(null);
      activeElRef.current = null;
    }, 90);
  }, []);

  // Pointer + focus listeners drive the tooltip.
  useEffect(() => {
    const handlePointerOver = (event: PointerEvent) => {
      const target = findTarget(event.target as Element | null);
      if (!target) return;
      const related = event.relatedTarget as Node | null;
      if (related && target.el.contains(related)) return;
      if (target.el === activeElRef.current) return;
      scheduleShow(target.el, target.def);
    };

    const handlePointerOut = (event: PointerEvent) => {
      const target = findTarget(event.target as Element | null);
      if (!target) return;
      const related = event.relatedTarget as Node | null;
      if (related && target.el.contains(related)) return;
      scheduleHide();
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = findTarget(event.target as Element | null);
      if (!target) return;
      bumpUsage(target.def.id);
      window.clearTimeout(showTimer.current);
      window.clearTimeout(hideTimer.current);
      setTip(null);
      activeElRef.current = null;
    };

    const handleFocusIn = (event: FocusEvent) => {
      // Typing into a field should never be covered by a tooltip.
      if (isTypingTarget(event.target)) return;
      const target = findTarget(event.target as Element | null);
      if (target) scheduleShow(target.el, target.def, true);
    };

    const handleFocusOut = () => scheduleHide();

    document.addEventListener("pointerover", handlePointerOver, true);
    document.addEventListener("pointerout", handlePointerOut, true);
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("focusin", handleFocusIn, true);
    document.addEventListener("focusout", handleFocusOut, true);
    return () => {
      document.removeEventListener("pointerover", handlePointerOver, true);
      document.removeEventListener("pointerout", handlePointerOut, true);
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("focusin", handleFocusIn, true);
      document.removeEventListener("focusout", handleFocusOut, true);
    };
  }, [bumpUsage, scheduleHide, scheduleShow]);

  // Keyboard shortcut engine. Every shortcut shown in a tooltip runs from here.
  useEffect(() => {
    let chord: string | null = null;
    let chordTimer: number | undefined;

    const clearChord = () => {
      chord = null;
      window.clearTimeout(chordTimer);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      // Onboarding and the first lap own the keyboard while they are on screen.
      if (document.body.dataset.onboarding === "true" || document.querySelector(".dz-tour")) return;
      if (event.key === "Escape") {
        clearChord();
        setSheetOpen(false);
        setTip(null);
        activeElRef.current = null;
        closeFloatingPanels();
        return;
      }

      const typing = isTypingTarget(event.target);
      const helpKey = event.key === "?" || (event.key === "/" && event.shiftKey);
      if (!typing && helpKey) {
        event.preventDefault();
        clearChord();
        setTip(null);
        activeElRef.current = null;
        setSheetOpen((open) => !open);
        return;
      }

      if (sheetOpen) return;

      if (typing && !((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        clearChord();
        return;
      }

      if (chord === "g") {
        const navAction = NAV_CHORD[event.key.toLowerCase()];
        clearChord();
        if (navAction) {
          event.preventDefault();
          runAction(navAction);
          return;
        }
      }

      if (!typing && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === "g") {
        chord = "g";
        chordTimer = window.setTimeout(() => {
          chord = null;
        }, 1200);
        return;
      }

      const match = actions.find((action) => action.specs.some((spec) => matchSpec(spec, event)));
      if (match) {
        event.preventDefault();
        clearChord();
        runAction(match.id);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(chordTimer);
    };
  }, [actions, runAction, sheetOpen]);

  // The profile menu's Help item opens the cheat sheet.
  useEffect(() => {
    const openSheet = () => {
      closeFloatingPanels();
      setTip(null);
      activeElRef.current = null;
      setSheetOpen(true);
    };
    window.addEventListener("dropzone:shortcuts", openSheet);
    return () => window.removeEventListener("dropzone:shortcuts", openSheet);
  }, []);

  const sheetActions = useMemo(
    () =>
      actions.filter((action) => {
        if (action.id === "shortcut-help") return false;
        if (!action.when) return true;
        return typeof document !== "undefined" && !!document.querySelector(action.when);
      }),
    [actions, pathname, sheetOpen],
  );

  const sheetTitle = useCallback((action: Shortcut) => {
    if (action.id.startsWith("filter-")) {
      const index = Number(action.id.split("-")[1]) - 1;
      const button = document.querySelectorAll<HTMLElement>(".main .filters .filter")[index];
      const label = button?.textContent?.replace(/\s+/g, " ").trim();
      if (label) return `Filter: ${label}`;
    }
    return action.title;
  }, []);

  if (!mounted) return null;

  const placement = tip ? (tip.rect.top < 150 ? "bottom" : "top") : "top";
  const viewportWidth = typeof window === "undefined" ? 1024 : window.innerWidth;
  const half = Math.min(150, Math.max(80, (viewportWidth - 24) / 2));
  const left = tip ? Math.min(Math.max(tip.rect.left + tip.rect.width / 2, 12 + half), viewportWidth - 12 - half) : 0;
  const top = tip ? (placement === "bottom" ? tip.rect.bottom + 10 : tip.rect.top - 10) : 0;

  return (
    <>
      {tip &&
        createPortal(
          <div
            className="dz-tip"
            data-placement={placement}
            id={TOOLTIP_ID}
            role="tooltip"
            style={{ left, top }}
          >
            <div className="dz-tip-inner">
              <span className="dz-tip-title">{tip.label}</span>
              {tip.spec && (
                <span className="dz-tip-keys">
                  {specToTokens(tip.spec, isMac).map((token, index) =>
                    token === "then" ? (
                      <span className="sep-key" key={`${token}-${index}`}>
                        ›
                      </span>
                    ) : (
                      <kbd key={`${token}-${index}`}>{token}</kbd>
                    ),
                  )}
                </span>
              )}
            </div>
          </div>,
          document.body,
        )}

      {sheetOpen &&
        createPortal(
          <div
            className="dz-sheet-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSheetOpen(false);
            }}
          >
            <section className="dz-sheet" role="dialog" aria-modal="true" aria-labelledby="dz-sheet-title">
              <header className="dz-sheet-head">
                <div>
                  <div className="dz-sheet-eyebrow">QUICK HELP</div>
                  <h2 id="dz-sheet-title">Keyboard shortcuts</h2>
                </div>
                <button className="dz-sheet-close" onClick={() => setSheetOpen(false)} aria-label="Close keyboard shortcuts">
                  ×
                </button>
              </header>
              <p className="dz-sheet-note">
                <span className="pip" />
                Tooltips adapt to you: controls you use often wait a beat before explaining themselves, rarely used ones surface faster.
              </p>
              <div className="dz-sheet-groups">
                {SHEET_GROUPS.map((group) => {
                  const rows = sheetActions.filter((action) => action.group === group);
                  if (!rows.length) return null;
                  return (
                    <div className="dz-sheet-group" key={group}>
                      <h3>{group}</h3>
                      <div className="dz-sheet-list">
                        {rows.map((action) => (
                          <button
                            className="dz-sheet-row"
                            key={action.id}
                            onClick={() => {
                              runAction(action.id);
                              setSheetOpen(false);
                            }}
                          >
                            <span>{sheetTitle(action)}</span>
                            <span className="dz-sheet-keys">
                              {specToTokens(action.specs[0], isMac).map((token, index) =>
                                token === "then" ? (
                                  <span className="sep-key" key={`${token}-${index}`}>
                                    then
                                  </span>
                                ) : (
                                  <kbd key={`${token}-${index}`}>{token}</kbd>
                                ),
                              )}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <footer className="dz-sheet-foot">
                <span>
                  Press <kbd>?</kbd> anytime to open this sheet.
                </span>
                <span>
                  <kbd>Esc</kbd> closes it.
                </span>
                <button
                  className="dz-sheet-replay"
                  type="button"
                  onClick={() => {
                    setSheetOpen(false);
                    window.dispatchEvent(new Event("dropzone:tutorial:replay"));
                  }}
                >
                  Run the lap again
                </button>
              </footer>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
