# Dropzone — Next.js frontend prototype

A Next.js 16 App Router conversion of the supplied Dropzone HTML/CSS design. The five supplied workspace screens have been converted into React/TypeScript view components and share a reusable application shell and sidebar.

## Requirements

- Node.js 20.9+ (Node 22 or newer recommended)
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Routes

- `/` — Home
- `/library` — Library
- `/deadlines` — Deadlines
- `/activity` — Activity
- `/members` — Members
- `/documents/[documentId]` — Document viewer and collaboration demo

## Demo interactions

- Sidebar navigation uses Next.js App Router routes.
- Class dropdown supports switching between sample classes, joining and creating a class.
- Sample classes already in the switcher use codes `2010`, `2026` and `4321`; `7890` is available to test joining a new sample class.
- Home search, quick file filters, Library search, subject expand/collapse, sort control, deadline search, Activity filters and member filters are wired up.
- `Share a file` opens the native file picker and allows title and subject selection.
- `Add deadline` works from Home, Deadlines and the document viewer.
- Document viewer supports local comments, page-referenced annotations, important markings and source-linked deadlines.
- Sample uploads, created classes, deadlines and collaboration notes are saved in the current browser's `localStorage`.

## Important limitations

This is a **frontend prototype**, not a connected multi-user product. It does not have real Google authentication, an API, database, object storage, server-side file upload, permission enforcement, live collaboration or cross-device persistence. Uploaded file metadata and collaboration notes are saved locally in the browser only. The document viewer uses a designed preview placeholder because the supplied HTML did not include the actual PDF files.

To make Dropzone a real shared workspace, replace the local mock operations with backend API calls, add authentication and authorization, and store uploaded file binaries in object storage.

## Visual fidelity

- Original design tokens and CSS values are preserved in `app/globals.css`.
- The Home, Library, Deadlines, Activity and Members page structures were converted into React components under `components/views/`.
- The sidebar and shared shell are separate components.
- The Home avatar stack represents class members, not online users, following the agreed product decision.
- Responsive overrides and the new interaction/dialog styles are appended after the source stylesheet.
