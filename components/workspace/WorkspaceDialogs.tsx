"use client";

import type { FormEvent } from "react";
import type { DialogKind } from "@/lib/classes";
import { JoinClassDialog } from "@/components/workspace/JoinClassDialog";
import type { JoinClassDialogProps } from "@/components/workspace/JoinClassDialog";
import { CreateClassDialog } from "@/components/workspace/CreateClassDialog";
import type { CreateClassDialogProps } from "@/components/workspace/CreateClassDialog";
import { UploadDialog } from "@/components/workspace/UploadDialog";
import type { UploadDialogProps } from "@/components/workspace/UploadDialog";
import { CreateDeadlineDialog } from "@/components/workspace/CreateDeadlineDialog";
import type { CreateDeadlineDialogProps } from "@/components/workspace/CreateDeadlineDialog";

export type WorkspaceDialogsProps = {
  dialog: DialogKind;
  onCloseDialog: () => void;
  join: Omit<JoinClassDialogProps, "onClose">;
  create: Omit<CreateClassDialogProps, "onClose">;
  upload: Omit<UploadDialogProps, "onClose">;
  deadline: Omit<CreateDeadlineDialogProps, "onClose">;
};

export function WorkspaceDialogs({ dialog, onCloseDialog, join, create, upload, deadline }: WorkspaceDialogsProps) {
  if (!dialog) return null;

  return (
    <div
      className="dz-modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCloseDialog();
      }}
    >
      <section className="dz-modal" role="dialog" aria-modal="true" aria-labelledby="dz-modal-title">
        <button className="dz-modal-close" onClick={onCloseDialog} aria-label="Close dialog">
          ×
        </button>
        {dialog === "join" && <JoinClassDialog {...join} onClose={onCloseDialog} />}
        {dialog === "create" && <CreateClassDialog {...create} onClose={onCloseDialog} />}
        {dialog === "upload" && <UploadDialog {...upload} onClose={onCloseDialog} />}
        {dialog === "deadline" && <CreateDeadlineDialog {...deadline} onClose={onCloseDialog} />}
      </section>
    </div>
  );
}
