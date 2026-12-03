"use client";

import type { FormEvent } from "react";

export type UploadDialogProps = {
  pickedFile: File | null;
  uploadTitle: string;
  uploadSubject: string;
  uploading: boolean;
  onTitleChange: (v: string) => void;
  onSubjectChange: (v: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
};

export function UploadDialog({
  pickedFile,
  uploadTitle,
  uploadSubject,
  uploading,
  onTitleChange,
  onSubjectChange,
  onSubmit,
  onClose,
}: UploadDialogProps) {
  return (
    <>
      <div className="dz-modal-eyebrow">SHARE WITH YOUR CLASS</div>
      <h2 id="dz-modal-title">Review your file</h2>
      <form onSubmit={onSubmit} className="dz-form">
        <div className="dz-file-selected">
          <span className="dz-file-icon">↥</span>
          <div>
            <strong>{pickedFile?.name}</strong>
            <small>{pickedFile ? `${(pickedFile.size / (1024 * 1024)).toFixed(2)} MB` : "Selected file"}</small>
          </div>
        </div>
        <label>
          Document title
          <input value={uploadTitle} onChange={(e) => onTitleChange(e.target.value)} required />
        </label>
        <label>
          Subject
          <select value={uploadSubject} onChange={(e) => onSubjectChange(e.target.value)}>
            <option>Data Structures</option>
            <option>Database Management</option>
            <option>Design and Analysis of Algorithms</option>
            <option>Discrete Mathematics</option>
            <option>Other</option>
          </select>
        </label>
        <p className="dz-muted">This demo stores file details in this browser only. Shared file storage needs the backend.</p>
        <div className="dz-modal-actions">
          <button type="button" className="dz-btn dz-btn-quiet" onClick={onClose}>
            Cancel
          </button>
          <button className="dz-btn dz-btn-primary" disabled={uploading} type="submit">
            {uploading ? "Uploading…" : "Upload file"}
          </button>
        </div>
      </form>
    </>
  );
}
