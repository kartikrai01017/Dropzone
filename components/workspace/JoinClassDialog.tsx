"use client";

import type { FormEvent } from "react";
import type { DemoClass } from "@/lib/classes";

export type JoinClassDialogProps = {
  classes: DemoClass[];
  joinableClasses: DemoClass[];
  joinCode: string;
  joinPreview: DemoClass | null;
  joinError: string;
  onJoinCodeChange: (code: string) => void;
  onSubmitJoin: (event: FormEvent<HTMLFormElement>) => void;
  onBack: () => void;
  onConfirmJoin: () => void;
  onClose: () => void;
};

export function JoinClassDialog({
  joinCode,
  joinPreview,
  joinError,
  onJoinCodeChange,
  onSubmitJoin,
  onBack,
  onConfirmJoin,
  onClose,
}: JoinClassDialogProps) {
  return (
    <>
      <div className="dz-modal-eyebrow">JOIN A CLASS</div>
      <h2 id="dz-modal-title">Enter your class code</h2>
      {!joinPreview ? (
        <form onSubmit={onSubmitJoin} className="dz-form">
          <p className="dz-muted">Enter the four-digit code shared by your class admin.</p>
          <label>
            Class code
            <input
              autoFocus
              inputMode="numeric"
              maxLength={4}
              value={joinCode}
              onChange={(e) => {
                onJoinCodeChange(e.target.value.replace(/\D/g, "").slice(0, 4));
              }}
              placeholder="e.g. 2010"
            />
          </label>
          {joinError && <p className="dz-error">{joinError}</p>}
          <div className="dz-modal-actions">
            <button type="button" className="dz-btn dz-btn-quiet" onClick={onClose}>
              Cancel
            </button>
            <button className="dz-btn dz-btn-primary" type="submit">
              Find class
            </button>
          </div>
          <p className="dz-demo-hint">Demo codes: 2010, 2026, 4321, 7890</p>
        </form>
      ) : (
        <div className="dz-form">
          <p className="dz-muted">Check that this is the right workspace before joining.</p>
          <div className="dz-class-preview">
            <div className="dz-preview-icon">▤</div>
            <div>
              <strong>{joinPreview.name}</strong>
              <span>
                {joinPreview.code} · {joinPreview.term}
              </span>
              <small>{joinPreview.members} members</small>
            </div>
          </div>
          <div className="dz-modal-actions">
            <button className="dz-btn dz-btn-quiet" onClick={onBack}>
              Back
            </button>
            <button className="dz-btn dz-btn-primary" onClick={onConfirmJoin}>
              Join class
            </button>
          </div>
        </div>
      )}
    </>
  );
}
