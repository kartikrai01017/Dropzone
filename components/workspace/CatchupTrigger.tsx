"use client";

import type { JSX } from "react";
import { useWorkspaceData } from "@/components/workspace/WorkspaceDataProvider";

export function CatchupTrigger(): JSX.Element {
  const data = useWorkspaceData();
  return (
    <button
      className="btn btn-secondary catchup-trigger"
      onClick={() => window.dispatchEvent(new Event("dropzone:open-catchup"))}
      type="button"
    >
      <svg viewBox="0 0 24 24">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.7 21a2 2 0 0 1-3.4 0" />
      </svg>
      Catch-up
      {data.unreadCatchupCount > 0 ? (
        <span className="catchup-trigger-count">{data.unreadCatchupCount}</span>
      ) : null}
    </button>
  );
}
