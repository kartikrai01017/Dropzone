"use client";

import type { FormEvent } from "react";

export type CreateClassDialogProps = {
  className: string;
  courseCode: string;
  term: string;
  createdCode: string;
  onClassNameChange: (v: string) => void;
  onCourseCodeChange: (v: string) => void;
  onTermChange: (v: string) => void;
  onCreate: (e: FormEvent<HTMLFormElement>) => void;
  onCopyCode: () => void;
  onOpenClass: () => void;
  onClose: () => void;
};

export function CreateClassDialog({
  className,
  courseCode,
  term,
  createdCode,
  onClassNameChange,
  onCourseCodeChange,
  onTermChange,
  onCreate,
  onCopyCode,
  onOpenClass,
  onClose,
}: CreateClassDialogProps) {
  return (
    <>
      <div className="dz-modal-eyebrow">NEW WORKSPACE</div>
      <h2 id="dz-modal-title">Create a class</h2>
      {!createdCode ? (
        <form onSubmit={onCreate} className="dz-form">
          <label>
            Class name
            <input autoFocus value={className} onChange={(e) => onClassNameChange(e.target.value)} placeholder="e.g. Data Structures 201" required />
          </label>
          <label>
            Course code
            <input value={courseCode} onChange={(e) => onCourseCodeChange(e.target.value)} placeholder="e.g. CS 201" required />
          </label>
          <label>
            Semester / academic period
            <select value={term} onChange={(e) => onTermChange(e.target.value)}>
              <option>Fall 2026</option>
              <option>Spring 2027</option>
              <option>Semester 1</option>
              <option>Semester 2</option>
            </select>
          </label>
          <div className="dz-modal-actions">
            <button type="button" className="dz-btn dz-btn-quiet" onClick={onClose}>
              Cancel
            </button>
            <button className="dz-btn dz-btn-primary" type="submit">
              Create class
            </button>
          </div>
        </form>
      ) : (
        <div className="dz-form">
          <p className="dz-muted">Your class is ready. You are the admin in this frontend demo.</p>
          <div className="dz-code-card">
            <span>CLASS JOIN CODE</span>
            <strong>{createdCode}</strong>
            <button className="dz-btn dz-btn-quiet" onClick={onCopyCode}>
              Copy code
            </button>
          </div>
          <div className="dz-modal-actions">
            <button className="dz-btn dz-btn-primary" onClick={onOpenClass}>
              Open class
            </button>
          </div>
        </div>
      )}
    </>
  );
}
