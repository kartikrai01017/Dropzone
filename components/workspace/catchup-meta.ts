import type { CatchupItem } from "@/lib/workspace";

export function catchupIcon(type: CatchupItem["type"]): string {
  if (type === "deadline") return "▦";
  if (type === "file") return "↥";
  if (type === "recognition") return "★";
  if (type === "mention") return "@";
  if (type === "reply") return "↩";
  return "✎";
}

export function catchupBucket(item: CatchupItem): "needs" | "soon" | "later" {
  if (item.priority <= 1) return "needs";
  if (item.type === "deadline") return "soon";
  return "later";
}
