"use client";

import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";

const menuCloseTimers = new WeakMap<Element, number>();

function aimMenu(menu: HTMLElement | null, trigger: HTMLElement | null, event: MouseEvent | null) {
  if (!menu) return;
  window.clearTimeout(menuCloseTimers.get(menu));
  menu.classList.remove("closing");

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

export type MenuKind = "class" | "profile" | "filter" | "search";

export type WorkspaceMenus = {
  closeAll: () => void;
  openSearch: (event?: MouseEvent | null, trigger?: HTMLElement | null) => void;
  toggleClass: (trigger: HTMLElement, event: MouseEvent) => void;
  toggleProfile: (trigger: HTMLElement, event: MouseEvent) => void;
  toggleFilter: (trigger: HTMLElement, event: MouseEvent) => void;
};

export function useWorkspaceMenus(rootRef: RefObject<HTMLElement | null>): WorkspaceMenus {
  const openSearch = useCallback((event: MouseEvent | null = null, trigger: HTMLElement | null = null) => {
    const root = rootRef.current;
    if (!root) return;
    const panel = root.querySelector<HTMLElement>(".search-panel");
    if (panel && !panel.classList.contains("open")) {
      aimMenu(panel, trigger || root.querySelector<HTMLElement>(".search-hero"), event);
      panel.classList.add("open");
    }
    root.querySelector(".search-overlay")?.classList.add("open");
    root.querySelector<HTMLInputElement>(".search-hero input")?.focus();
  }, [rootRef]);

  const closeAll = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll(".class-dropdown, .profile-dropdown, .filter-popover, .search-panel").forEach(closeMenu);
    const classToggle = root.querySelector<HTMLElement>(".class-pill");
    classToggle?.classList.remove("open");
    classToggle?.setAttribute("aria-expanded", "false");
    root.querySelector(".dropdown-overlay")?.classList.remove("open");
    root.querySelector(".search-overlay")?.classList.remove("open");
  }, [rootRef]);

  useEffect(() => {
    const handleCloseRequest = () => closeAll();
    window.addEventListener("dropzone:close-menus", handleCloseRequest);
    return () => window.removeEventListener("dropzone:close-menus", handleCloseRequest);
  }, [closeAll]);

  const toggleClass = useCallback((classToggle: HTMLElement, event: MouseEvent) => {
    const root = rootRef.current;
    if (!root) return;
    const menu = root.querySelector<HTMLElement>(".class-dropdown");
    const wasOpen = menu?.classList.contains("open");
    closeAll();
    if (!wasOpen && menu) {
      aimMenu(menu, classToggle, event);
      menu.classList.add("open");
      root.querySelector(".dropdown-overlay")?.classList.add("open");
      const classPill = root.querySelector<HTMLElement>(".class-pill");
      classPill?.classList.add("open");
      classPill?.setAttribute("aria-expanded", "true");
    }
  }, [rootRef, closeAll]);

  const toggleProfile = useCallback((profileToggle: HTMLElement, event: MouseEvent) => {
    const root = rootRef.current;
    if (!root) return;
    const menu = root.querySelector<HTMLElement>(".profile-dropdown");
    const wasOpen = menu?.classList.contains("open");
    closeAll();
    if (!wasOpen && menu) {
      aimMenu(menu, profileToggle, event);
      menu.classList.add("open");
      root.querySelector(".dropdown-overlay")?.classList.add("open");
    }
  }, [rootRef, closeAll]);

  const toggleFilter = useCallback((filterToggle: HTMLElement, event: MouseEvent) => {
    const popover = filterToggle.parentElement?.querySelector<HTMLElement>(".filter-popover");
    if (!popover) return;
    if (popover.classList.contains("open")) {
      closeMenu(popover);
    } else {
      aimMenu(popover, filterToggle, event);
      popover.classList.add("open");
    }
  }, []);

  return { closeAll, openSearch, toggleClass, toggleProfile, toggleFilter };
}
