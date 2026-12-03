# Dropzone: Three-Phase Delivery Plan

Source: [`next-feature-plan.md`](./next-feature-plan.md)

This plan turns the four requested features into three shippable phases. Each phase leaves the product usable on its own. The current build is still a frontend-only prototype: files, comments, catch-up state and badges are stored in the browser, with clear labels where a backend is required.

## Product decisions locked for this round

1. **Files are class resources.** Uploading should create a durable record, a preview when the browser can render it, a download, and a personal shelf. “My Library” is a tab inside the Library page, not a separate route.
2. **Discussion lives with the document.** There is no global class chat. Questions, replies, page context, helpful marks and resolution belong to one document so the conversation has a home.
3. **Catch-up is a dialog, not a destination.** It opens from the Home card and the Home header. The sidebar stays focused on the class workspace. Read state is private.
4. **Badges recognize quality, not volume.** No leaderboard, streak or public ranking. Badges appear quietly in My Library and on Members.
5. **Local-first now, backend-ready later.** `localStorage` holds records and preferences; IndexedDB holds real file blobs. The data shapes are deliberately close to what an API will need.

---

## Phase 1 — Persistent files and My Library

### Goal
A classmate can upload a file, find it again, preview or download it, save someone else’s file, and recover something they removed.

### Scope
- Data-driven Library with two tabs: **Class library** and **My library**.
- Upload flow writes metadata to `localStorage` and the binary to IndexedDB.
- File rows support open, download, save/unsave, delete and restore.
- Search across title, subject, uploader, description and file name; filter by type; sort by recent, name or subject.
- Subject groups remain collapsible and keep the existing visual language.
- My Library summary: uploads, saved files, storage used, badges earned, storage meter and Recently removed.
- Upload validation: supported types, 100 MB per-file cap, visible failure state.
- Honest empty states for sample records that have metadata but no binary.

### Data
- `LibraryFile`: id, title, subject, type, uploader, ownerId, createdAt, updated, description, fileName, mimeType, size, sizeBytes, version, quality, pages.
- `LibraryPrefs`: savedIds, deletedIds, importantIds, lastViewed.
- IndexedDB store keyed by file id.

### Frontend surfaces
- `components/views/LibraryView.tsx`
- `components/workspace-shell.tsx` (upload)
- `lib/workspace.ts`, `lib/file-store.ts`
- `app/globals.css` (library shelf, tabs, storage meter, row actions)

### Acceptance criteria
- An uploaded PDF or image survives a page reload and opens with a real preview.
- Download returns the original file.
- Saving a class file adds it to My Library and survives reload.
- Deleting an owned file moves it to Recently removed and Restore returns it.
- Search and type filters never show a deleted file in the active shelf.
- Every sample record without a binary says so instead of pretending to download.

### Metrics
- Upload completion rate.
- Percentage of uploads opened or downloaded within 7 days.
- Saved-file rate per active member.
- Search → open conversion.

### Risks
- Browser storage quota. Mitigation: per-file cap, storage meter, clear error copy.
- IndexedDB unavailable in private modes. Mitigation: metadata still saves and the UI explains the missing binary.
- Duplicate uploads. Mitigation: keep version metadata and plan duplicate detection in the backend phase.

---

## Phase 2 — Document discussion and catch-up

### Goal
A classmate can ask a question on the exact file, get a useful reply, and later see only the items that actually need them.

### Scope
- Document viewer becomes a real discussion surface:
  - root comments with author, page badge and relative time;
  - threaded replies;
  - Helpful marks from classmates (not self);
  - emoji reaction count;
  - resolve / reopen for the author or a moderator;
  - private page notes kept separately from class comments.
- Discussion is document-scoped. There is no global chat channel or chat nav item.
- Catch-up dialog:
  - opens from the Home catch-up card, the Home header trigger, and Activity;
  - priority order: mentions/replies → deadlines → new files → follow-ups → recognition;
  - filters for everything, unread, needs you, deadlines, new files;
  - mark read, mark unread, mark all with an eight-second undo;
  - digest preference (daily / weekly / off) stored locally.
- Read state is private and never shown to classmates.

### Data
- `Comment`: id, documentId, parentId, author, authorMark, body, createdAt, page, resolved, resolvedBy, reactions, helpful, helpfulBy.
- `CatchupItem`: id, type, title, detail, reason, createdAt, documentId, priority, read.
- `DigestPrefs`: frequency, email.

### Frontend surfaces
- `components/document-viewer.tsx`
- `components/views/CatchupView.tsx` (dialog content)
- `components/workspace/CatchupCard.tsx`
- `components/workspace/CatchupTrigger.tsx`
- `components/workspace-shell.tsx` (dialog host)
- `components/workspace/WorkspaceDataProvider.tsx`

### Acceptance criteria
- A comment posted on a document appears in that document after reload.
- A reply is nested under its parent and can receive Helpful marks.
- Resolving a thread is visible but does not delete the discussion.
- Catch-up opens as a dialog without leaving the current page.
- Opening a catch-up item marks it read; mark-all is undoable.
- The sidebar has no Catch-up or Chat entries.

### Metrics
- Percentage of documents with at least one discussion.
- Median time to first reply.
- Helpful marks per answered question.
- Catch-up open → item open rate.
- Mark-all usage versus item-by-item reading.

### Risks
- Notification fatigue. Mitigation: finite priority list, no badge on every event.
- Comments becoming a de facto chat. Mitigation: keep the composer anchored to the document and page; no global channel.
- Read-state ambiguity. Mitigation: one watermark per user, private by default, undo on bulk actions.

---

## Phase 3 — Recognition, hardening and backend readiness

### Goal
Make contribution visible without turning it into a competition, then remove the prototype’s local-only limits.

### Scope
- Badge case on Members and a compact recognition strip in My Library.
- Badge rules are quality-gated:
  - **First Drop** — a quality file stays live and is opened by classmates.
  - **Good Catch** — a classmate marks your answer Helpful.
  - **Conversation Starter** — a thread you started reaches three participants.
  - **Curator** — five quality files.
  - **Anchor** — ten Helpful marks from five or more distinct classmates.
  - **Welcome Wagon** — first helpful reply to a new member.
- Progress is visible only to the owner; member badges are descriptive, not ranked.
- Replace local persistence with:
  - authenticated class membership;
  - object storage and signed download URLs;
  - server-side comment and read-state APIs;
  - real-time delivery for comments (not a separate chat product);
  - moderation, reporting and admin controls;
  - email digest worker with unsubscribe.
- Accessibility and performance pass: keyboard rows, focus states, reduced motion, large-file handling, empty/error/loading states.

### Data and services
- `files`, `file_versions`, `comments`, `comment_helpful`, `catchup_events`, `read_watermarks`, `badges`, `member_badges`, `digest_preferences`.
- Permission checks on every file, comment and badge read.
- Server-computed badge progress; client never grants a badge.

### Frontend surfaces
- `components/workspace/Badges.tsx`
- `components/views/MembersView.tsx`
- `components/views/LibraryView.tsx` (recognition strip)
- API clients replacing `lib/storage.ts` and `lib/file-store.ts`

### Acceptance criteria
- A badge cannot be earned by reloading or editing local storage.
- A member sees only badges and progress they are allowed to see.
- Files are downloadable only by current class members.
- Comment delivery works across two browsers without a refresh.
- Digest respects frequency and unsubscribe.
- All new surfaces pass keyboard and screen-reader checks.

### Metrics
- Weekly active contributors.
- Helpful marks per active member.
- Badge earn rate by rule, with a quality review.
- Cross-device file access success.
- Comment delivery latency and failure rate.
- Digest open and unsubscribe rates.

### Risks
- Gaming badges. Mitigation: quality gates, distinct-classmate requirements, no points or streaks.
- Real-time complexity. Mitigation: start with document-scoped subscriptions and polling fallback.
- Moderation load. Mitigation: report flow, admin removal, audit log.
- Migration from local demo data. Mitigation: one-time import of uploaded metadata where possible; otherwise start clean with a clear notice.

---

## Delivery sequence

| Step | Phase | Outcome |
| --- | --- | --- |
| 1 | 1 | Upload → IndexedDB + metadata; Library tabs and My Library |
| 2 | 1 | Preview, download, save, delete/restore, search/filter/sort |
| 3 | 2 | Document discussion with threads, Helpful, resolve, page notes |
| 4 | 2 | Catch-up dialog, priority rules, read state, digest preference |
| 5 | 3 | Badge case and member recognition |
| 6 | 3 | Backend, permissions, real-time, moderation, accessibility hardening |

## Definition of done for this frontend pass

- `npm run typecheck` passes.
- `npm run build` passes.
- Library includes both Class library and My Library.
- Uploaded files persist locally and preview/download when the browser supports them.
- Discussion is available only inside a document.
- Catch-up opens as a dialog from Home and Activity; it is not in the sidebar.
- Badges appear in My Library and Members without a leaderboard.
- Every backend-dependent limitation is labeled in the UI.
