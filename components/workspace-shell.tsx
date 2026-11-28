"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { HoverSystem } from "@/components/hover-system";
import seedDocuments from "@/lib/documents.json";

type DialogKind = "join" | "create" | "upload" | "deadline" | null;
type DemoClass = { name: string; code: string; term: string; members: number; joinCode: string };
type DemoDocument = { id: string; title: string; subject: string; type: string; uploader: string; updated: string; size?: string };

const INITIAL_CLASSES: DemoClass[] = [
  { name: "Data Structures 201", code: "CS 201", term: "Fall 2026", members: 34, joinCode: "2010" },
  { name: "Database Management", code: "CS 204", term: "Fall 2026", members: 31, joinCode: "2026" },
  { name: "Computer Networks", code: "CS 306", term: "Fall 2026", members: 28, joinCode: "4321" },
];
const JOINABLE_CLASSES: DemoClass[] = [
  { name: "Operating Systems 301", code: "CS 301", term: "Fall 2026", members: 27, joinCode: "7890" },
];

const esc = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeLocal<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be unavailable */ }
}

type SavedProfile = { name?: string; role?: string; className?: string; goals?: string[] };
const ROLE_LABELS: Record<string, string> = {
  student: "Student · Section A",
  instructor: "Instructor · Class admin",
  ta: "TA · Section A",
};

/* The onboarding answers personalize the real sidebar, not just their own screens. */
function applySavedProfile(root: HTMLElement | null) {
  if (!root) return;
  let profile: SavedProfile = {};
  try { profile = JSON.parse(localStorage.getItem("dropzone.onboarding.v1") || "{}") as SavedProfile; } catch { return; }
  const name = (profile.name || "").trim();
  if (!name) return;
  const short = name.split(/\s+/)[0];
  const parts = name.split(/\s+/).filter(Boolean);
  const mark = (parts[0]?.[0] || "") + (parts[1]?.[0] || "");
  const roleLabel = ROLE_LABELS[profile.role || "student"] || ROLE_LABELS.student;

  root.querySelectorAll<HTMLElement>(".profile-name, .pd-name").forEach((node) => { node.textContent = name; });
  root.querySelectorAll<HTMLElement>(".profile .avatar, .pd-header .avatar").forEach((node) => { node.textContent = mark.toUpperCase(); });
  root.querySelectorAll<HTMLElement>(".profile-role, .pd-role").forEach((node) => { node.textContent = roleLabel; });
  const email = root.querySelector<HTMLElement>(".pd-email");
  if (email) email.textContent = `${name.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@uni.edu`;

  const head = root.querySelector<HTMLElement>("#view-home .page-head > div:first-child");
  if (head) {
    let chip = head.querySelector<HTMLElement>(".dz-personal");
    if (!chip) {
      chip = document.createElement("div");
      chip.className = "dz-personal";
      head.prepend(chip);
    }
    chip.textContent = `Hey ${short} — make yourself at home ✦`;
  }
}

/* A panel grows from the pointer's side of the trigger and collapses back there. */
const menuCloseTimers = new WeakMap<Element, number>();

function aimMenu(menu: HTMLElement | null, trigger: HTMLElement | null, event: MouseEvent | null) {
  if (!menu) return;
  window.clearTimeout(menuCloseTimers.get(menu));
  menu.classList.remove("closing");

  // Measure the panel while hidden so the origin comes from its real corners.
  const priorDisplay = menu.style.display;
  const priorVisibility = menu.style.visibility;
  menu.style.visibility = "hidden";
  menu.style.display = "flex";
  const panel = menu.getBoundingClientRect();
  menu.style.display = priorDisplay;
  menu.style.visibility = priorVisibility;

  const rect = trigger?.getBoundingClientRect();
  const x = event && (event.clientX || event.clientY) ? event.clientX : rect ? rect.left + 8 : 0;
  const y = event && (event.clientX || event.clientY) ? event.clientY : rect ? rect.top + 8 : 0;
  const fromLeft = x < panel.left + panel.width / 2;
  const fromTop = y < panel.top + panel.height / 2;
  const vertical = fromTop ? "down" : "up";
  const horizontal = fromLeft ? "right" : "left";

  menu.style.setProperty("--dz-origin", `${fromLeft ? "0%" : "100%"} ${fromTop ? "0%" : "100%"}`);
  menu.style.setProperty("--dz-from-x", `${fromLeft ? -9 : 9}px`);
  menu.style.setProperty("--dz-from-y", `${fromTop ? -10 : 10}px`);
  menu.style.setProperty("--dz-row-x", `${fromLeft ? -6 : 6}px`);
  menu.dataset.dzDir = `${vertical}-${horizontal}`;
  Array.from(menu.children).forEach((child, index) => (child as HTMLElement).style.setProperty("--i", String(Math.min(index, 7))));
}

function closeMenu(node: Element) {
  if (!node.classList.contains("open")) return;
  const menu = node as HTMLElement;
  menu.classList.remove("open");
  menu.classList.add("closing");
  const timer = window.setTimeout(() => {
    menu.classList.remove("closing");
    menuCloseTimers.delete(menu);
  }, 150);
  menuCloseTimers.set(menu, timer);
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [toast, setToast] = useState("");
  const [selectedClass, setSelectedClass] = useState(INITIAL_CLASSES[0].name);
  const [classes, setClasses] = useState<DemoClass[]>(INITIAL_CLASSES);
  const [joinCode, setJoinCode] = useState("");
  const [joinPreview, setJoinPreview] = useState<DemoClass | null>(null);
  const [joinError, setJoinError] = useState("");
  const [className, setClassName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [term, setTerm] = useState("Fall 2026");
  const [createdCode, setCreatedCode] = useState("");
  const [pickedFile, setPickedFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadSubject, setUploadSubject] = useState("Data Structures");
  const [uploading, setUploading] = useState(false);
  const [deadlineTitle, setDeadlineTitle] = useState("");
  const [deadlineSubject, setDeadlineSubject] = useState("AOA");
  const [deadlineDate, setDeadlineDate] = useState("");
  const [deadlineTime, setDeadlineTime] = useState("23:59");

  useEffect(() => {
    const savedClasses = readLocal<DemoClass[]>("dropzone.classes", INITIAL_CLASSES);
    const savedSelected = readLocal<string>("dropzone.selectedClass", INITIAL_CLASSES[0].name);
    setClasses(savedClasses);
    setSelectedClass(savedSelected);
    applySavedProfile(rootRef.current);
  }, []);

  useEffect(() => {
    const handleProfile = (event: Event) => {
      const detail = (event as CustomEvent<SavedProfile>).detail;
      if (detail?.className) setSelectedClass(detail.className);
      applySavedProfile(rootRef.current);
    };
    window.addEventListener("dropzone:profile", handleProfile);
    return () => window.removeEventListener("dropzone:profile", handleProfile);
  }, []);

  useEffect(() => {
    applySavedProfile(rootRef.current);
  }, [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Synchronize the class menu from the locally saved demo classes.
    const dropdown = root.querySelector<HTMLElement>(".class-dropdown");
    if (dropdown) {
      dropdown.querySelectorAll(".cd-item").forEach((node) => node.remove());
      const divider = dropdown.querySelector(".cd-divider");
      classes.forEach((item) => {
        const link = document.createElement("a");
        link.className = `cd-item${item.name === selectedClass ? " active" : ""}`;
        link.href = "#";
        link.dataset.className = item.name;
        link.innerHTML = `<span class="cd-dot"></span><span class="cd-name">${esc(item.name)}</span>${item.name === selectedClass ? '<span class="cd-check">✓</span>' : ""}`;
        dropdown.insertBefore(link, divider || null);
      });
    }

    // Restore local demo uploads/deadlines when moving between workspace routes.
    const timer = window.setTimeout(() => {
      readLocal<DemoDocument[]>("dropzone.uploadedDocuments", []).forEach(addUploadedDocumentToPage);
      readLocal<Array<{ title: string; subject: string; date: string; time: string; id?: string }>>("dropzone.deadlines", []).forEach((item, index) => addDeadlineToPage({ ...item, id: item.id || `${item.title}-${index}` }));
      readLocal<DemoActivity[]>("dropzone.activity", []).forEach(addActivityToPage);
    }, 0);

    // Synchronize the active navigation item and current class label after route changes.
    root.querySelectorAll<HTMLAnchorElement>(".nav-item[data-view]").forEach((item) => {
      const view = item.dataset.view;
      const href = item.getAttribute("href") || "/";
      const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    const classLabel = root.querySelector<HTMLElement>(".class-pill .cp-name");
    if (classLabel) classLabel.textContent = selectedClass;
    if (pathname === "/") {
      const current = classes.find((item) => item.name === selectedClass);
      const heading = root.querySelector<HTMLElement>(".page-head h1");
      if (heading) heading.textContent = selectedClass;
      const meta = root.querySelector<HTMLElement>(".page-head .meta");
      if (current && meta) {
        const spans = meta.querySelectorAll("span");
        if (spans[0]) spans[0].innerHTML = `<b>${esc(current.code)}</b>`;
        if (spans[2]) spans[2].textContent = current.term;
        if (spans[4]) spans[4].innerHTML = `<b>${current.members}</b> members`;
      }
    }
    document.title = `Dropzone — ${pathname === "/" ? "Home" : pathname.split("/").filter(Boolean).at(-1) || "Home"}`;
    return () => window.clearTimeout(timer);
  }, [pathname, selectedClass, classes]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const closeFloatingPanels = () => {
      root.querySelectorAll(".class-dropdown, .profile-dropdown, .filter-popover, .search-panel").forEach(closeMenu);
      root.querySelector(".class-pill")?.classList.remove("open");
      root.querySelector(".dropdown-overlay")?.classList.remove("open");
      root.querySelector(".search-overlay")?.classList.remove("open");
    };

    const openSearch = (event: MouseEvent | null = null, trigger: HTMLElement | null = null) => {
      const panel = root.querySelector<HTMLElement>(".search-panel");
      if (panel && !panel.classList.contains("open")) {
        aimMenu(panel, trigger || root.querySelector<HTMLElement>(".search-hero"), event);
        panel.classList.add("open");
      }
      root.querySelector(".search-overlay")?.classList.add("open");
      root.querySelector<HTMLInputElement>(".search-hero input")?.focus();
    };

    const applyHomeFilter = (label: string) => {
      root.querySelectorAll(".docs-grid .doc").forEach((card) => {
        const chip = card.querySelector(".file-chip")?.textContent?.toLowerCase() || "";
        const visible = label === "all" || (label === "pdfs" && chip.includes("pdf")) || (label === "notes" && chip.includes("note")) || (label === "slides" && chip.includes("slide"));
        (card as HTMLElement).style.display = visible ? "" : "none";
      });
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const actionEl = target.closest<HTMLElement>("[data-action]");
      const action = actionEl?.dataset.action;
      if (action) {
        event.preventDefault();
        if (action === "join-class") { setJoinCode(""); setJoinPreview(null); setJoinError(""); setDialog("join"); closeFloatingPanels(); return; }
        if (action === "create-class") { setClassName(""); setCourseCode(""); setCreatedCode(""); setDialog("create"); closeFloatingPanels(); return; }
        if (action === "upload") { fileInputRef.current?.click(); return; }
        if (action === "deadline") { setDeadlineTitle(""); setDeadlineDate(""); setDialog("deadline"); return; }
        if (action === "invite-members") {
          const code = classes.find((item) => item.name === selectedClass)?.joinCode || "2010";
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(code).then(() => setToast(`Class join code copied: ${code}`)).catch(() => setToast(`Class join code: ${code} (copy it manually).`));
          } else {
            setToast(`Class join code: ${code} (copy it manually).`);
          }
          return;
        }
        if (action === "member-menu") { setToast("Member management actions are available to class admins."); return; }
        if (action === "profile-settings") { setToast("Account and class settings will be connected in the next settings pass."); closeFloatingPanels(); return; }
        if (action === "help") { window.dispatchEvent(new Event("dropzone:shortcuts")); closeFloatingPanels(); return; }
        if (action === "sign-out") { setToast("Sign-out requires the authentication provider to be configured."); closeFloatingPanels(); return; }
      }

      const classChoice = target.closest<HTMLElement>("[data-class-name]");
      if (classChoice) {
        event.preventDefault();
        const name = classChoice.dataset.className || "Data Structures 201";
        setSelectedClass(name);
        writeLocal("dropzone.selectedClass", name);
        closeFloatingPanels();
        return;
      }

      const classToggle = target.closest<HTMLElement>("[data-class-toggle]");
      if (classToggle) {
        event.preventDefault();
        const menu = root.querySelector<HTMLElement>(".class-dropdown");
        const wasOpen = menu?.classList.contains("open");
        closeFloatingPanels();
        if (!wasOpen && menu) {
          aimMenu(menu, classToggle, event);
          menu.classList.add("open");
          root.querySelector(".dropdown-overlay")?.classList.add("open");
          root.querySelector(".class-pill")?.classList.add("open");
        }
        return;
      }

      const profileToggle = target.closest<HTMLElement>("[data-profile-toggle]");
      if (profileToggle) {
        event.preventDefault();
        const menu = root.querySelector<HTMLElement>(".profile-dropdown");
        const wasOpen = menu?.classList.contains("open");
        closeFloatingPanels();
        if (!wasOpen && menu) {
          aimMenu(menu, profileToggle, event);
          menu.classList.add("open");
          root.querySelector(".dropdown-overlay")?.classList.add("open");
        }
        return;
      }

      if (target.closest(".dropdown-overlay")) { closeFloatingPanels(); return; }
      if (target.closest(".search-overlay")) { closeFloatingPanels(); return; }
      if (!target.closest(".filter-more")) root.querySelectorAll(".filter-popover").forEach(closeMenu);

      const nav = target.closest<HTMLAnchorElement>("a.nav-item[data-view]");
      if (nav) {
        event.preventDefault();
        router.push(nav.getAttribute("href") || "/");
        closeFloatingPanels();
        return;
      }

      const searchTrigger = target.closest<HTMLElement>("[data-search-trigger]");
      if (searchTrigger) { openSearch(event, searchTrigger); return; }

      const filterToggle = target.closest<HTMLElement>("[data-filter-toggle]");
      if (filterToggle) {
        event.preventDefault();
        const popover = filterToggle.parentElement?.querySelector<HTMLElement>(".filter-popover");
        if (!popover) return;
        if (popover.classList.contains("open")) closeMenu(popover);
        else {
          aimMenu(popover, filterToggle, event);
          popover.classList.add("open");
        }
        return;
      }

      const subjectHeader = target.closest<HTMLElement>(".subject-head, .other-head");
      if (subjectHeader) {
        const group = subjectHeader.parentElement;
        const expanded = subjectHeader.getAttribute("aria-expanded") !== "false";
        subjectHeader.setAttribute("aria-expanded", String(!expanded));
        group?.classList.toggle("collapsed", expanded);
        return;
      }

      const filter = target.closest<HTMLButtonElement>(".filters .filter");
      if (filter) {
        filter.parentElement?.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
        filter.classList.add("active");
        const label = filter.textContent?.trim().toLowerCase() || "all";
        if (pathname === "/") applyHomeFilter(label);
        if (pathname === "/members") {
          root.querySelectorAll<HTMLElement>(".member").forEach((row) => {
            const isAdmin = !!row.querySelector(".member-role.admin");
            row.style.display = label === "all" || (label === "admins" && isAdmin) || (label === "students" && !isAdmin) ? "" : "none";
          });
        }
        if (pathname === "/activity") {
          root.querySelectorAll<HTMLElement>(".feed-row").forEach((row) => {
            const icon = row.querySelector(".feed-ico")?.className || "";
            const visible = label === "all" || (label === "uploads" && icon.includes("doc")) || (label === "notes" && icon.includes("note")) || (label === "answers" && icon.includes("ans"));
            row.style.display = visible ? "" : "none";
          });
        }
        if (pathname === "/deadlines") {
          root.querySelectorAll<HTMLElement>(".dl-row").forEach((row, index) => {
            row.style.display = label === "all" || (label === "this week" && index < 3) || (label === "next week" && index >= 3) ? "" : "none";
          });
        }
        return;
      }

      const recentChip = target.closest<HTMLElement>(".sp-chip");
      if (recentChip) {
        const input = root.querySelector<HTMLInputElement>(".search-hero input");
        if (input) { input.value = recentChip.textContent?.trim() || ""; input.dispatchEvent(new Event("input", { bubbles: true })); }
        return;
      }
      const searchQuickFilter = target.closest<HTMLElement>(".sp-filter");
      if (searchQuickFilter) {
        const label = searchQuickFilter.textContent?.trim().toLowerCase() || "all";
        root.querySelectorAll(".filters .filter").forEach((item) => item.classList.remove("active"));
        const button = Array.from(root.querySelectorAll<HTMLButtonElement>(".filters .filter")).find((item) => item.textContent?.trim().toLowerCase() === label);
        button?.classList.add("active");
        applyHomeFilter(label);
      }

      if (target.closest(".doc-row-menu")) { event.preventDefault(); setToast("Document actions: this menu will be connected to class permissions and storage."); return; }

      const docRow = target.closest<HTMLElement>(".doc-row[data-document-id]");
      if (docRow && !target.closest(".doc-row-menu")) {
        event.preventDefault();
        router.push(`/documents/${docRow.dataset.documentId}`);
        return;
      }

      const sortButton = target.closest<HTMLElement>(".sort");
      if (sortButton) {
        const label = sortButton.querySelector("span");
        if (label) {
          const options = pathname === "/deadlines" ? ["By urgency", "Date (soonest)", "Name (A–Z)"] : ["Recently added", "Recently updated", "Name (A–Z)"];
          const next = (options.indexOf(label.textContent || options[0]) + 1) % options.length;
          label.textContent = options[next];
          if (pathname === "/library") {
            root.querySelectorAll<HTMLElement>(".subject-body, .other-body").forEach((container) => {
              const rows = Array.from(container.querySelectorAll<HTMLElement>(".doc-row"));
              rows.sort((a, b) => {
                if (options[next].includes("Name")) return (a.querySelector(".doc-row-title")?.textContent || "").localeCompare(b.querySelector(".doc-row-title")?.textContent || "");
                const toTime = (row: HTMLElement) => Date.parse(`${row.dataset.date || "Jan 1"} 2026`) || 0;
                return toTime(b) - toTime(a);
              }).forEach((row) => container.appendChild(row));
            });
          } else if (pathname === "/deadlines") {
            const list = root.querySelector<HTMLElement>(".deadline-list");
            const rows = Array.from(list?.querySelectorAll<HTMLElement>(".dl-row") || []);
            if (options[next].includes("Name")) rows.sort((a, b) => (a.querySelector(".dl-title")?.textContent || "").localeCompare(b.querySelector(".dl-title")?.textContent || ""));
            else if (options[next].includes("Date")) rows.reverse();
            rows.forEach((row) => list?.appendChild(row));
          }
        }
        return;
      }
    };

    const handleInput = (event: Event) => {
      const input = event.target as HTMLInputElement;
      if (!(input instanceof HTMLInputElement)) return;
      const q = input.value.toLowerCase().trim();
      if (input.closest(".search-hero")) {
        openSearch();
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".docs-grid .doc"));
        cards.forEach((card) => { card.style.display = (card.textContent || "").toLowerCase().includes(q) ? "" : "none"; });
        const matches = cards.filter((card) => (card.textContent || "").toLowerCase().includes(q)).slice(0, 5);
        const results = root.querySelector<HTMLElement>(".sp-results");
        if (results) results.innerHTML = q ? (matches.length ? matches.map((card) => `<a class="sp-result" href="${esc(card.getAttribute("href") || "#")}"><strong>${esc(card.querySelector(".doc-title")?.textContent || "Document")}</strong><span>${esc(card.querySelector(".doc-meta")?.textContent || "")}</span></a>`).join("") : `<div class="sp-empty">No matching documents found.</div>`) : `<div class="sp-empty">Results will appear here as you type.</div>`;
        return;
      }
      if (pathname === "/library" && input.closest(".toolbar")) {
        root.querySelectorAll<HTMLElement>(".doc-row").forEach((row) => { row.style.display = (row.textContent || "").toLowerCase().includes(q) ? "" : "none"; });
        root.querySelectorAll<HTMLElement>(".subject, .other").forEach((group) => {
          const visibleRows = Array.from(group.querySelectorAll<HTMLElement>(".doc-row")).some((row) => row.style.display !== "none");
          group.style.display = visibleRows || !q ? "" : "none";
        });
        return;
      }
      const selector = pathname === "/deadlines" ? ".dl-row" : pathname === "/activity" ? ".feed-row" : pathname === "/members" ? ".member" : "";
      if (selector && input.closest(".toolbar")) {
        root.querySelectorAll<HTMLElement>(selector).forEach((row) => { row.style.display = (row.textContent || "").toLowerCase().includes(q) ? "" : "none"; });
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.body.dataset.onboarding === "true" || document.querySelector(".dz-tour")) return;
      if (event.key === "Escape") closeFloatingPanels();
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        const input = root.querySelector<HTMLInputElement>(".search-hero input");
        if (input) { event.preventDefault(); openSearch(); }
      }
      if (event.key === "Enter" || event.key === " ") {
        const target = event.target as HTMLElement | null;
        const docRow = target?.closest<HTMLElement>(".doc-row[data-document-id]");
        if (docRow && target === docRow) {
          event.preventDefault();
          router.push(`/documents/${docRow.dataset.documentId}`);
          return;
        }
        const subjectHeader = target?.closest<HTMLElement>(".subject-head, .other-head");
        if (subjectHeader && target === subjectHeader) {
          event.preventDefault();
          const expanded = subjectHeader.getAttribute("aria-expanded") !== "false";
          subjectHeader.setAttribute("aria-expanded", String(!expanded));
          subjectHeader.parentElement?.classList.toggle("collapsed", expanded);
        }
      }
    };

    const handleFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches(".search-hero input")) openSearch();
    };
    const handleCloseRequest = () => closeFloatingPanels();
    root.addEventListener("click", handleClick);
    root.addEventListener("input", handleInput);
    root.addEventListener("focusin", handleFocus);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("dropzone:close-menus", handleCloseRequest);
    return () => {
      root.removeEventListener("click", handleClick);
      root.removeEventListener("input", handleInput);
      root.removeEventListener("focusin", handleFocus);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("dropzone:close-menus", handleCloseRequest);
    };
  }, [pathname, router, classes, selectedClass]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const allowed = /\.(pdf|doc|docx|ppt|pptx|txt|png|jpe?g)$/i.test(file.name);
    if (!allowed) { setToast("That file type is not supported in this prototype."); return; }
    setPickedFile(file);
    setUploadTitle(file.name.replace(/\.[^.]+$/, ""));
    setUploadSubject("Data Structures");
    setDialog("upload");
    event.target.value = "";
  };

  const submitJoin = (event: FormEvent) => {
    event.preventDefault();
    const match = [...classes, ...JOINABLE_CLASSES].find((item) => item.joinCode === joinCode.trim());
    if (!/^\d{4}$/.test(joinCode.trim()) || !match) {
      setJoinError("We couldn't find a class with that code. Check the four digits and try again.");
      setJoinPreview(null);
      return;
    }
    if (classes.some((item) => item.name === match.name)) {
      setJoinError("You're already a member of this class. You can switch to it from the class menu.");
      setJoinPreview(null);
      return;
    }
    setJoinError("");
    setJoinPreview(match);
  };

  const confirmJoin = () => {
    if (!joinPreview) return;
    const next = classes.some((item) => item.name === joinPreview.name) ? classes : [...classes, joinPreview];
    setClasses(next);
    setSelectedClass(joinPreview.name);
    writeLocal("dropzone.classes", next);
    writeLocal("dropzone.selectedClass", joinPreview.name);
    setDialog(null);
    setToast(`Joined ${joinPreview.name}`);
    router.push("/");
  };

  const submitCreate = (event: FormEvent) => {
    event.preventDefault();
    if (!className.trim() || !courseCode.trim()) return;
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setCreatedCode(code);
    const created: DemoClass = { name: className.trim(), code: courseCode.trim().toUpperCase(), term, members: 1, joinCode: code };
    const next = [...classes, created];
    setClasses(next);
    setSelectedClass(created.name);
    writeLocal("dropzone.classes", next);
    writeLocal("dropzone.selectedClass", created.name);
  };

  const submitUpload = (event: FormEvent) => {
    event.preventDefault();
    if (!pickedFile || !uploadTitle.trim()) return;
    setUploading(true);
    window.setTimeout(() => {
      const item: DemoDocument = {
        id: `uploaded-${Date.now()}`,
        title: uploadTitle.trim(),
        subject: uploadSubject,
        type: pickedFile.type.includes("pdf") || pickedFile.name.toLowerCase().endsWith(".pdf") ? "pdf" : pickedFile.name.toLowerCase().endsWith(".ppt") || pickedFile.name.toLowerCase().endsWith(".pptx") ? "slide" : "doc",
        uploader: "Alex Rivera",
        updated: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        size: `${(pickedFile.size / (1024 * 1024)).toFixed(1)} MB`,
      };
      const saved = readLocal<DemoDocument[]>("dropzone.uploadedDocuments", []);
      writeLocal("dropzone.uploadedDocuments", [item, ...saved]);
      addUploadedDocumentToPage(item);
      recordActivity({ title: `${item.title} uploaded`, detail: `${item.subject} · ${item.type.toUpperCase()}`, type: "upload", documentId: item.id });
      setUploading(false);
      setDialog(null);
      setPickedFile(null);
      setToast("File uploaded to this local demo. A backend is needed to share it with classmates.");
    }, 650);
  };

  const submitDeadline = (event: FormEvent) => {
    event.preventDefault();
    if (!deadlineTitle.trim() || !deadlineDate) return;
    const item = { title: deadlineTitle.trim(), subject: deadlineSubject, date: deadlineDate, time: deadlineTime };
    const saved = readLocal<typeof item[]>("dropzone.deadlines", []);
    writeLocal("dropzone.deadlines", [item, ...saved]);
    addDeadlineToPage(item);
    recordActivity({ title: `Deadline added: ${item.title}`, detail: `${item.subject} · ${item.date} at ${item.time}`, type: "deadline" });
    setDialog(null);
    setToast("Deadline saved in this local demo.");
  };

  return (
    <div className="app" ref={rootRef}>
      <div className="dropdown-overlay" />
      <div className="search-overlay" />
      <Sidebar />
      <main className="main">{children}</main>
      <input ref={fileInputRef} type="file" hidden onChange={handleFileChange} accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg" />

      {dialog && (
        <div className="dz-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null); }}>
          <section className="dz-modal" role="dialog" aria-modal="true" aria-labelledby="dz-modal-title">
            <button className="dz-modal-close" onClick={() => setDialog(null)} aria-label="Close dialog">×</button>
            {dialog === "join" && (
              <>
                <div className="dz-modal-eyebrow">JOIN A CLASS</div>
                <h2 id="dz-modal-title">Enter your class code</h2>
                {!joinPreview ? (
                  <form onSubmit={submitJoin} className="dz-form">
                    <p className="dz-muted">Enter the four-digit code shared by your class admin.</p>
                    <label>Class code<input autoFocus inputMode="numeric" maxLength={4} value={joinCode} onChange={(e) => { setJoinCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setJoinError(""); }} placeholder="e.g. 2010" /></label>
                    {joinError && <p className="dz-error">{joinError}</p>}
                    <div className="dz-modal-actions"><button type="button" className="dz-btn dz-btn-quiet" onClick={() => setDialog(null)}>Cancel</button><button className="dz-btn dz-btn-primary" type="submit">Find class</button></div>
                    <p className="dz-demo-hint">Demo codes: 2010, 2026, 4321, 7890</p>
                  </form>
                ) : (
                  <div className="dz-form">
                    <p className="dz-muted">Check that this is the right workspace before joining.</p>
                    <div className="dz-class-preview"><div className="dz-preview-icon">▤</div><div><strong>{joinPreview.name}</strong><span>{joinPreview.code} · {joinPreview.term}</span><small>{joinPreview.members} members</small></div></div>
                    <div className="dz-modal-actions"><button className="dz-btn dz-btn-quiet" onClick={() => setJoinPreview(null)}>Back</button><button className="dz-btn dz-btn-primary" onClick={confirmJoin}>Join class</button></div>
                  </div>
                )}
              </>
            )}

            {dialog === "create" && (
              <>
                <div className="dz-modal-eyebrow">NEW WORKSPACE</div>
                <h2 id="dz-modal-title">Create a class</h2>
                {!createdCode ? (
                  <form onSubmit={submitCreate} className="dz-form">
                    <label>Class name<input autoFocus value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. Data Structures 201" required /></label>
                    <label>Course code<input value={courseCode} onChange={(e) => setCourseCode(e.target.value)} placeholder="e.g. CS 201" required /></label>
                    <label>Semester / academic period<select value={term} onChange={(e) => setTerm(e.target.value)}><option>Fall 2026</option><option>Spring 2027</option><option>Semester 1</option><option>Semester 2</option></select></label>
                    <div className="dz-modal-actions"><button type="button" className="dz-btn dz-btn-quiet" onClick={() => setDialog(null)}>Cancel</button><button className="dz-btn dz-btn-primary" type="submit">Create class</button></div>
                  </form>
                ) : (
                  <div className="dz-form">
                    <p className="dz-muted">Your class is ready. You are the admin in this frontend demo.</p>
                    <div className="dz-code-card"><span>CLASS JOIN CODE</span><strong>{createdCode}</strong><button className="dz-btn dz-btn-quiet" onClick={() => { if (navigator.clipboard?.writeText) navigator.clipboard.writeText(createdCode).then(() => setToast("Join code copied.")).catch(() => setToast(`Your join code is ${createdCode}. Copy it manually.`)); else setToast(`Your join code is ${createdCode}. Copy it manually.`); }}>Copy code</button></div>
                    <div className="dz-modal-actions"><button className="dz-btn dz-btn-primary" onClick={() => { setDialog(null); router.push("/"); }}>Open class</button></div>
                  </div>
                )}
              </>
            )}

            {dialog === "upload" && (
              <>
                <div className="dz-modal-eyebrow">SHARE WITH YOUR CLASS</div>
                <h2 id="dz-modal-title">Review your file</h2>
                <form onSubmit={submitUpload} className="dz-form">
                  <div className="dz-file-selected"><span className="dz-file-icon">↥</span><div><strong>{pickedFile?.name}</strong><small>{pickedFile ? `${(pickedFile.size / (1024 * 1024)).toFixed(2)} MB` : "Selected file"}</small></div></div>
                  <label>Document title<input value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)} required /></label>
                  <label>Subject<select value={uploadSubject} onChange={(e) => setUploadSubject(e.target.value)}><option>Data Structures</option><option>Database Management</option><option>Design and Analysis of Algorithms</option><option>Discrete Mathematics</option><option>Other</option></select></label>
                  <p className="dz-muted">This demo stores file details in this browser only. Shared file storage needs the backend.</p>
                  <div className="dz-modal-actions"><button type="button" className="dz-btn dz-btn-quiet" onClick={() => setDialog(null)}>Cancel</button><button className="dz-btn dz-btn-primary" disabled={uploading} type="submit">{uploading ? "Uploading…" : "Upload file"}</button></div>
                </form>
              </>
            )}

            {dialog === "deadline" && (
              <>
                <div className="dz-modal-eyebrow">CLASS DEADLINE</div>
                <h2 id="dz-modal-title">Add a deadline</h2>
                <form onSubmit={submitDeadline} className="dz-form">
                  <label>Deadline title<input autoFocus value={deadlineTitle} onChange={(e) => setDeadlineTitle(e.target.value)} placeholder="e.g. AOA Assignment" required /></label>
                  <label>Subject<select value={deadlineSubject} onChange={(e) => setDeadlineSubject(e.target.value)}><option>AOA</option><option>DBMS</option><option>OOP</option><option>Data Structures</option><option>Other</option></select></label>
                  <div className="dz-two-fields"><label>Due date<input type="date" value={deadlineDate} onChange={(e) => setDeadlineDate(e.target.value)} required /></label><label>Time<input type="time" value={deadlineTime} onChange={(e) => setDeadlineTime(e.target.value)} required /></label></div>
                  <div className="dz-modal-actions"><button type="button" className="dz-btn dz-btn-quiet" onClick={() => setDialog(null)}>Cancel</button><button className="dz-btn dz-btn-primary" type="submit">Save deadline</button></div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
      {toast && <div className="dz-toast" role="status">{toast}</div>}
      <HoverSystem />
    </div>
  );
}

type DemoActivity = { id: string; title: string; detail: string; type: "upload" | "comment" | "annotation" | "important" | "deadline"; time: string; documentId?: string; person: string };

function recordActivity(input: Omit<DemoActivity, "id" | "time" | "person">) {
  const activity: DemoActivity = { ...input, id: String(Date.now()), time: "Just now", person: "Alex Rivera" };
  const saved = readLocal<DemoActivity[]>("dropzone.activity", []);
  writeLocal("dropzone.activity", [activity, ...saved]);
  addActivityToPage(activity);
}

function addActivityToPage(item: DemoActivity) {
  const iconClass = item.type === "upload" ? "doc" : item.type === "deadline" ? "dl" : item.type === "comment" ? "ans" : "note";
  const icon = item.type === "upload" ? "↥" : item.type === "deadline" ? "▦" : item.type === "comment" ? "☷" : "✎";
  document.querySelectorAll<HTMLElement>(".feed").forEach((feed) => {
    if (feed.querySelector(`[data-activity-id="${CSS.escape(item.id)}"]`)) return;
    const row = document.createElement("a");
    row.className = "feed-row new"; row.dataset.activityId = item.id;
    row.href = item.documentId ? `/documents/${item.documentId}` : "/activity";
    row.innerHTML = `<span class="feed-ico ${iconClass}">${icon}</span><div class="feed-main"><div class="feed-title">${esc(item.title)} <span class="new-badge">New</span></div><div class="feed-meta"><b>${esc(item.person)}</b> · ${esc(item.detail)}</div></div><span class="feed-time">${esc(item.time)}</span>`;
    feed.prepend(row);
  });
}

function addUploadedDocumentToPage(item: DemoDocument) {
  const type = item.type === "slide" ? "slide" : item.type === "note" ? "note" : item.type === "pdf" ? "pdf" : "doc";
  const icon = type === "slide" ? "▤" : type === "note" ? "▧" : "▱";
  const id = esc(item.id); const title = esc(item.title); const subject = esc(item.subject); const uploader = esc(item.uploader);
  document.querySelectorAll<HTMLElement>(".docs-grid").forEach((grid) => {
    if (grid.querySelector(`[data-document-id="${CSS.escape(item.id)}"]`)) return;
    const card = document.createElement("a");
    card.className = "doc"; card.href = `/documents/${id}`; card.dataset.documentId = id;
    card.innerHTML = `<div class="doc-thumb ${type}"><div class="lines"><span></span><span></span><span></span><span></span></div><span class="ico">${icon}</span></div><div class="doc-body"><div class="doc-top"><div class="doc-title">${title}</div></div><div class="doc-meta"><span class="file-chip file-${type}"><span class="pip"></span>${type.toUpperCase()}</span><span class="sep"></span><span>${subject}</span><span class="sep"></span><span>Just now</span></div><div class="doc-foot"><span class="doc-author"><span class="mini">AR</span>${uploader}</span></div></div>`;
    grid.prepend(card);
  });
  const other = document.querySelector<HTMLElement>(".other-body");
  const group = Array.from(document.querySelectorAll<HTMLElement>(".subject")).find((node) => node.querySelector(".subject-name")?.textContent?.trim() === item.subject);
  const destination = group?.querySelector<HTMLElement>(".subject-body") || other;
  if (destination && !destination.querySelector(`[data-document-id="${CSS.escape(item.id)}"]`)) {
    const row = document.createElement("div"); row.className = "doc-row"; row.dataset.documentId = id; row.dataset.title = title; row.dataset.subject = subject; row.dataset.uploader = uploader; row.setAttribute("role", "link"); row.tabIndex = 0;
    row.innerHTML = `<div class="doc-row-icon ${type}">${icon}</div><div><div class="doc-row-title">${title}</div><div class="doc-row-meta"><span class="chip ${type}">${type.toUpperCase()}</span><span class="sep"></span><span>${subject}</span><span class="sep"></span><span>Just now</span></div></div><span class="doc-row-subject">${subject}</span><span class="doc-row-uploader"><span class="mini">AR</span>${uploader}</span><span class="doc-row-date">Just now</span><button class="doc-row-menu" aria-label="More actions">···</button>`;
    destination.prepend(row);
  }
}

function addDeadlineToPage(item: { title: string; subject: string; date: string; time: string; id?: string }) {
  const dateLabel = new Date(`${item.date}T${item.time}`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  document.querySelectorAll<HTMLElement>(".deadline-list").forEach((list) => {
    if (list.querySelector(`[data-deadline-id="${CSS.escape(`${item.title}-${item.date}`)}"]`)) return;
    const row = document.createElement("a"); row.className = "dl-row"; row.href = "/deadlines"; row.dataset.deadlineId = `${item.title}-${item.date}`;
    row.innerHTML = `<span class="dl-urg dl-urg-blue"><span class="pip"></span>Added</span><div><div class="dl-title">${esc(item.title)}</div><div class="dl-sub">${esc(item.subject)} · Deadline</div></div><div class="dl-when"><b>${dateLabel}</b><span>${esc(item.time)}</span></div>`;
    list.prepend(row);
  });
  document.querySelectorAll<HTMLElement>(".timeline").forEach((timeline) => {
    if (timeline.querySelector(`[data-deadline-id="${CSS.escape(`${item.title}-${item.date}`)}"]`)) return;
    const row = document.createElement("a"); row.className = "tl-item tl-blue"; row.href = "/deadlines"; row.dataset.deadlineId = `${item.title}-${item.date}`;
    row.innerHTML = `<span class="tl-dot"></span><div class="tl-body"><div class="dl-title">${esc(item.title)}</div><div class="dl-sub">${esc(item.subject)} · Deadline</div></div><div class="dl-when"><b>${dateLabel}</b>${esc(item.time)}</div>`;
    timeline.appendChild(row);
  });
}
