"use client";

import type { FormEvent } from "react";

export type CreateDeadlineDialogProps = {
  deadlineTitle: string;
  deadlineSubject: string;
  deadlineDate: string;
  deadlineTime: string;
  onTitleChange: (v: string) => void;
  onSubjectChange: (v: string) => void;
  onDateChange: (v: string) => void;
  onTimeChange: (v: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function CreateDeadlineDialog({
  deadlineTitle,
  deadlineSubject,
  deadlineDate,
  deadlineTime,
  onTitleChange,
  onSubjectChange,
  onDateChange,
  onTimeChange,
  onSubmit,
  onClose,
}: CreateDeadlineDialogProps) {
  return (
    <>
      <div className="dz-modal-eyebrow">CLASS DEADLINE</div>
      <h2 id="dz-modal-title">Add a deadline</h2>
      <form onSubmit={onSubmit} className="dz-form">
        <label>
          Deadline title
          <input autoFocus value={deadlineTitle} onChange={(e) => onTitleChange(e.target.value)} placeholder="e.g. AOA Assignment" required />
        </label>
        <label>
          Subject
          <select value={deadlineSubject} onChange={(e) => onSubjectChange(e.target.value)}>
            <option>AOA</option>
            <option>DBMS</option>
            <option>OOP</option>
            <option>Data Structures</option>
            <option>Other</option>
          </select>
        </label>
        <div className="dz-two-fields">
          <label>
            Due date
            <input type="date" value={deadlineDate} onChange={(e) => onDateChange(e.target.value)} required />
          </label>
          <label>
            Time
            <input type="time" value={deadlineTime} onChange={(e) => onTimeChange(e.target.value)} required />
          </label>
        </div>
        <div className="dz-modal-actions">
          <button type="button" className="dz-btn dz-btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="dz-btn dz-btn-primary" type="submit">
            Save deadline
          </button>
        </div>
      </form>
    </>
  );
}
