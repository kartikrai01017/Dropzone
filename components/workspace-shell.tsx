"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { HoverSystem } from "@/components/hover-system";
import { WorkspaceDialogs } from "@/components/workspace/WorkspaceDialogs";
import { CatchupView } from "@/components/views/CatchupView";
import { WorkspaceDataProvider, useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";
import { useWorkspaceMenus } from "@/hooks/useWorkspaceMenus";
import { JOINABLE_CLASSES } from "@/lib/classes";
import type { DemoClass, DialogKind } from "@/lib/classes";
import { esc } from "@/lib/storage";
import type { LibraryFile } from "@/lib/workspace";
import { formatBytes } from "@/lib/workspace";
import { putFileBlob } from "@/lib/file-store";

export function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <WorkspaceDataProvider>
      <WorkspaceShellInner>{children}</WorkspaceShellInner>
    </WorkspaceDataProvider>
  );
}

function WorkspaceShellInner({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { closeAll, openSearch, toggleClass, toggleProfile, toggleFilter } = useWorkspaceMenus(rootRef);
  const data = useWorkspaceData();
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [toast, setToast] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinPreview, setJoinPreview] = useState<import("@/lib/classes").DemoClass | null>(null);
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
  const [overlay, setOverlay] = useState<"catchup" | null>(null);

  useEffect(() => {
    const openCatchup = () => setOverlay("catchup");
    const closeOverlay = () => setOverlay(null);
    window.addEventListener("dropzone:open-catchup", openCatchup);
    window.addEventListener("dropzone:close-overlay", closeOverlay);
    return () => {
      window.removeEventListener("dropzone:open-catchup", openCatchup);
      window.removeEventListener("dropzone:close-overlay", closeOverlay);
    };
  }, []);

  useEffect(() => {
    if (!overlay) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOverlay(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [overlay]);

  useEffect(() => {
    setOverlay(null);
  }, [pathname]);

  useEffect(() => {
    const handleProfile = (event: Event) => {
      const detail = (event as CustomEvent<{ className?: string; name?: string; role?: string; goals?: string[] }>).detail;
      data.setProfileFromEvent(detail);
    };
    window.addEventListener("dropzone:profile", handleProfile);
    return () => window.removeEventListener("dropzone:profile", handleProfile);
  }, [data]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLAnchorElement>(".nav-item[data-view]").forEach((item) => {
      const href = item.getAttribute("href") || "/";
      const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    const classLabel = root.querySelector<HTMLElement>(".class-pill .cp-name");
    if (classLabel) classLabel.textContent = data.selectedClass;
    document.title = `Dropzone — ${pathname === "/" ? "Home" : pathname.split("/").filter(Boolean).at(-1) || "Home"}`;
  }, [pathname, data.selectedClass]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const closeFloatingPanels = () => closeAll();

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
        if (action === "join-class") {
          const code = actionEl?.closest(".class-dropdown")?.querySelector<HTMLInputElement>("[name='class-code']")?.value || "";
          setJoinCode(code.trim());
          setJoinPreview(null);
          setJoinError("");
          setDialog("join");
          closeFloatingPanels();
          return;
        }
        if (action === "create-class") { setClassName(""); setCourseCode(""); setCreatedCode(""); setDialog("create"); closeFloatingPanels(); return; }
        if (action === "upload") { fileInputRef.current?.click(); return; }
        if (action === "deadline") { setDeadlineTitle(""); setDeadlineDate(""); setDialog("deadline"); return; }
        if (action === "invite-members") {
          const code = data.classes.find((item) => item.name === data.selectedClass)?.joinCode || "2010";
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
        data.selectClass(name);
        closeFloatingPanels();
        return;
      }

      const classToggle = target.closest<HTMLElement>("[data-class-toggle]");
      if (classToggle) {
        event.preventDefault();
        toggleClass(classToggle, event);
        return;
      }

      const profileToggle = target.closest<HTMLElement>("[data-profile-toggle]");
      if (profileToggle) {
        event.preventDefault();
        toggleProfile(profileToggle, event);
        return;
      }

      if (target.closest(".dropdown-overlay")) { closeFloatingPanels(); return; }
      if (target.closest(".search-overlay")) { closeFloatingPanels(); return; }
      if (!target.closest(".filter-more")) {
        root.querySelectorAll<HTMLElement>(".filter-popover").forEach((node) => {
          if (node.classList.contains("open")) node.classList.remove("open");
        });
      }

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
        toggleFilter(filterToggle, event);
        return;
      }

      const subjectHeader = target.closest<HTMLElement>(".subject-head, .other-head");
      if (subjectHeader && !subjectHeader.hasAttribute("data-react-toggle")) {
        const group = subjectHeader.parentElement;
        const expanded = subjectHeader.getAttribute("aria-expanded") !== "false";
        subjectHeader.setAttribute("aria-expanded", String(!expanded));
        group?.classList.toggle("collapsed", expanded);
        return;
      }

      const filter = target.closest<HTMLButtonElement>(".filters .filter");
      if (filter) {
        if (filter.closest("[data-react-view]")) return;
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
      if (input.closest("[data-react-view]")) return;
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
      if (pathname === "/library" && input.closest(".toolbar") && !input.hasAttribute("data-react-filter")) {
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
        if (subjectHeader && !subjectHeader.hasAttribute("data-react-toggle") && target === subjectHeader) {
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
    root.addEventListener("click", handleClick);
    root.addEventListener("input", handleInput);
    root.addEventListener("focusin", handleFocus);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      root.removeEventListener("click", handleClick);
      root.removeEventListener("input", handleInput);
      root.removeEventListener("focusin", handleFocus);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [pathname, router, data.classes, data.selectedClass, closeAll, openSearch, toggleClass, toggleProfile, toggleFilter]);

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
    const match = [...data.classes, ...JOINABLE_CLASSES].find((item) => item.joinCode === joinCode.trim());
    if (!/^\d{4}$/.test(joinCode.trim()) || !match) {
      setJoinError("We couldn't find a class with that code. Check the four digits and try again.");
      setJoinPreview(null);
      return;
    }
    if (data.classes.some((item) => item.name === match.name)) {
      setJoinError("You're already a member of this class. You can switch to it from the class menu.");
      setJoinPreview(null);
      return;
    }
    setJoinError("");
    setJoinPreview(match);
  };

  const confirmJoin = () => {
    if (!joinPreview) return;
    data.joinClass(joinPreview);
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
    data.createClass(created);
  };

  const submitUpload = async (event: FormEvent) => {
    event.preventDefault();
    if (!pickedFile || !uploadTitle.trim()) return;
    setUploading(true);
    const id = `uploaded-${Date.now()}`;
    const lower = pickedFile.name.toLowerCase();
    const type = pickedFile.type.includes("pdf") || lower.endsWith(".pdf")
      ? "pdf"
      : lower.endsWith(".ppt") || lower.endsWith(".pptx")
        ? "slide"
        : pickedFile.type.startsWith("image/")
          ? "image"
          : "doc";
    const item: LibraryFile = {
      id,
      title: uploadTitle.trim(),
      subject: uploadSubject,
      type,
      uploader: data.currentUserName,
      updated: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      description: "Uploaded to My library on this device.",
      size: formatBytes(pickedFile.size),
      sizeBytes: pickedFile.size,
      mimeType: pickedFile.type || (type === "pdf" ? "application/pdf" : "application/octet-stream"),
      fileName: pickedFile.name,
      createdAt: new Date().toISOString(),
      version: 1,
      ownerId: "me",
      quality: false,
    };
    const stored = await putFileBlob(id, pickedFile);
    data.addUploadedDocument(item);
    data.recordActivity({ title: `${item.title} uploaded`, detail: `${item.subject} · ${item.type.toUpperCase()}`, type: "upload", documentId: item.id });
    setUploading(false);
    setDialog(null);
    setPickedFile(null);
    setToast(stored ? "Saved to My library on this device. A backend is still needed to share it with classmates." : "File details were saved, but this browser could not store the binary.");
    router.push("/library");
  };

  const submitDeadline = (event: FormEvent) => {
    event.preventDefault();
    if (!deadlineTitle.trim() || !deadlineDate) return;
    const item = { title: deadlineTitle.trim(), subject: deadlineSubject, date: deadlineDate, time: deadlineTime };
    data.addDeadline(item);
    data.recordActivity({ title: `Deadline added: ${item.title}`, detail: `${item.subject} · ${item.date} at ${item.time}`, type: "deadline" });
    setDialog(null);
    setToast("Deadline saved in this local demo.");
  };

  return (
    <div className="app" ref={rootRef}>
      <div className="dropdown-overlay" onClick={() => closeAll()} />
      <div className="search-overlay" onClick={() => closeAll()} />
      <Sidebar
        classes={data.classes}
        selectedClass={data.selectedClass}
        profileDisplay={data.profileDisplay}
        onSelectClass={(name) => { data.selectClass(name); closeAll(); }}
      />
      <main className="main">{children}</main>
      <input ref={fileInputRef} type="file" hidden onChange={handleFileChange} accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.png,.jpg,.jpeg" />

      <WorkspaceDialogs
        dialog={dialog}
        onCloseDialog={() => setDialog(null)}
        join={{
          classes: data.classes,
          joinableClasses: JOINABLE_CLASSES,
          joinCode,
          joinPreview,
          joinError,
          onJoinCodeChange: (code) => {
            setJoinCode(code);
            setJoinError("");
          },
          onSubmitJoin: submitJoin,
          onBack: () => setJoinPreview(null),
          onConfirmJoin: confirmJoin,
        }}
        create={{
          className,
          courseCode,
          term,
          createdCode,
          onClassNameChange: setClassName,
          onCourseCodeChange: setCourseCode,
          onTermChange: setTerm,
          onCreate: submitCreate,
          onCopyCode: () => {
            if (navigator.clipboard?.writeText) {
              navigator.clipboard
                .writeText(createdCode)
                .then(() => setToast("Join code copied."))
                .catch(() => setToast(`Your join code is ${createdCode}. Copy it manually.`));
            } else {
              setToast(`Your join code is ${createdCode}. Copy it manually.`);
            }
          },
          onOpenClass: () => {
            setDialog(null);
            router.push("/");
          },
        }}
        upload={{
          pickedFile,
          uploadTitle,
          uploadSubject,
          uploading,
          onTitleChange: setUploadTitle,
          onSubjectChange: setUploadSubject,
          onSubmit: submitUpload,
        }}
        deadline={{
          deadlineTitle,
          deadlineSubject,
          deadlineDate,
          deadlineTime,
          onTitleChange: setDeadlineTitle,
          onSubjectChange: setDeadlineSubject,
          onDateChange: setDeadlineDate,
          onTimeChange: setDeadlineTime,
          onSubmit: submitDeadline,
        }}
      />
      {toast && <div className="dz-toast" role="status">{toast}</div>}
      {overlay === "catchup" ? (
        <div className="dz-modal-backdrop overlay-backdrop" onClick={() => setOverlay(null)}>
          <div aria-label="Catch-up" aria-modal="true" className="overlay-modal catchup-overlay" onClick={(event) => event.stopPropagation()} role="dialog">
            <button aria-label="Close catch-up" className="dz-modal-close" onClick={() => setOverlay(null)} type="button">×</button>
            <CatchupView embedded />
          </div>
        </div>
      ) : null}
      <HoverSystem />
    </div>
  );
}


