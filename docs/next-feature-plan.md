# Dropzone: Next Feature Plan

**Status:** Proposal for review  
**Date:** 2 December 2026  
**Scope:** Product direction, UX, data model, delivery sequence, and research for the next four features.  
**Implementation:** None in this pass. This document does not change application code or existing files.

---

## 1. Executive summary

Dropzone already looks like a shared class workspace. It has Home, Library, Deadlines, Activity, Members, a class switcher, and a document viewer with comments and annotations. But it is still a frontend prototype:

- Uploaded files are metadata in `localStorage`; the actual file is never stored.
- Comments, annotations, deadlines, and activity are local to one browser.
- There is no authentication, class membership enforcement, server API, or real-time layer.
- The document preview is a designed placeholder, not a real PDF viewer.

The next four features should turn that prototype into a product students can rely on. The order matters because each feature creates the foundation for the next one.

| Priority | Feature | Outcome | Why this order | Proposed release |
|---|---|---|---|---|
| 1 | In-app persistent files | One durable, class-scoped library that works on any device | Everything else needs a stable file identity, permissions, and file events | M1 |
| 2 | File comments and live chat | Discussion attached to the work, plus lightweight class coordination | Needs files and identity; comments should ship before chat | M2 (comments), M3 (chat) |
| 3 | What you missed | A personal, finite catch-up view and digest | Needs reliable activity and read state from features 1 and 2 | M3 |
| 4 | Contribution badges | Recognition for helpful participation, without a leaderboard | Needs meaningful contribution data; shipping earlier would create empty or gameable badges | M4 |

**Recommended sequencing:** foundation, then files, then comments, then chat, then catch-up, then badges.

**Product sentence:** By the end of M4, a student can open Dropzone on any device, find the right class file, discuss it, catch up on what changed since their last visit, and be recognized for helping, without being pushed into a competition.

**What success looks like:** Weekly active class members who open or contribute to a class file becomes the north-star metric. The four features should increase that number without increasing notification opt-outs, reports, or storage waste.

---

## 2. Where Dropzone is today

### 2.1 Current product shape

| Surface | Current state | What it gives us |
|---|---|---|
| `/` Home | Class header, search, document cards, quick filters, upload action | The daily landing surface |
| `/library` Library | Subject groups, document rows, search, sort, filters | The natural home for persistent files |
| `/deadlines` Deadlines | Deadline list and add-deadline dialog | A reason to return and a catch-up priority |
| `/activity` Activity | Class-wide local feed with filters | The raw material for "what you missed" |
| `/members` Members | Member list, roles, invite action | The place for profiles and badge recognition |
| `/documents/[documentId]` | Placeholder preview, local comments, page annotations, important marking | The collaboration surface |
| `Share a file` dialog | Picks a local file, stores metadata only | The upload flow to replace with real storage |

The visual language, routes, and interaction patterns are worth preserving. The plan should extend the existing shell, not replace it.

### 2.2 The core gap

Dropzone currently has the **shape** of a shared workspace but not the **substance**:

- A student cannot upload a real PDF and open it on another device.
- A classmate cannot see a comment written in another browser.
- A class admin cannot remove a file, restore a deleted file, or see who uploaded what.
- Activity is not a reliable record because it lives only in one browser.
- There is no identity, so mentions, read state, and recognition are impossible.

### 2.3 Product principles for the next phase

1. **Durable first.** If a student shares a file, it should still be there next week, on another device. No silent loss.
2. **Context over noise.** Comments belong to files. Catch-up items link to their source. Chat is a bounded class channel, not an infinite feed.
3. **Calm by default.** Notifications are earned. Digests are opt-in. "You're caught up" is a valid end state.
4. **Recognition, not competition.** Badges explain what someone did. No leaderboard, no streak loss, no public ranking.
5. **Private by default.** Everything is class-scoped. No direct messages in the MVP. Admins get moderation tools, not surveillance tools.
6. **Accessible and mobile-ready.** The same core jobs must work on a phone, with a keyboard, and with a screen reader.

---

## 3. Research: what other apps teach us

### 3.1 Method

I reviewed official help documentation and product announcements for the apps below. The goal was not to copy features, but to understand the mechanics that make them work: where files live, how permissions are inherited, how comments are anchored, how unread state is calculated, how digests are bounded, and how recognition is awarded. Sources are listed in Appendix A.

### 3.2 Patterns at a glance

| Capability | Strong reference | Pattern worth adopting | Pattern to avoid |
|---|---|---|---|
| Persistent files | Google Classroom + Drive, Teams + SharePoint | Class-scoped library backed by real storage; permissions follow membership; versioning and recovery | Confusing split folders, hidden storage rules, link-only files that rot |
| File comments | Google Docs, Figma | Comments anchored to the file or page; mentions; resolve/reopen; reactions; unread state | Comment sprawl, email-only threads, no resolution |
| Live chat | Slack, Discord, Teams | One clear class channel; threads; mentions; unread markers; mute controls | Firehose channels, always-on badges, DMs in a class product |
| What you missed | Slack Recap, Teams Activity, Discord Inbox, Instagram "Caught Up" | Personal since-last-visit view, priority ordering, digest, explicit end state | Algorithmic ambiguity, infinite feed, suggested content |
| Contribution badges | Stack Overflow, GitHub, Duolingo | Legible criteria, quality gates, profile display, progress | Volume rewards, leaderboards, streak pressure, badge inflation |

### 3.3 Persistent files

**Google Classroom + Google Drive.** Classroom gives each class a Drive folder. Students can view, organize, and create files in their class folder, and can share folders with classmates. Classroom resources are linked to Drive rather than copied into a separate silo. The lesson is that students already expect familiar file behavior, but the teacher folder and student folder can diverge, which creates confusion about what is actually shared.

**Microsoft Teams + SharePoint.** Channel files live in SharePoint. The Files/Shared tab is a window onto a SharePoint document library, permissions follow team membership, versioning is available, and deleted files can be recovered from the SharePoint recycle bin. The lesson is that a class workspace should inherit access from class membership rather than manage a second permission list. The thing to avoid is exposing the underlying storage complexity to students.

**Notion.** File storage is shared across the workspace, with plan-based limits (for example, 512 MB total and 5 MB per file on the free plan, and larger limits on paid plans). The same file used twice only counts once. Notion explicitly notes that there is no single screen listing every file. The lesson is to make the Library a first-class surface, show storage usage before uploads fail, and deduplicate by content hash. Do not repeat the "where are all my files?" problem.

**Google Drive revisions.** Uploaded files keep revisions for a limited window (commonly 30 days or 100 versions, unless a version is marked "Keep forever"), and viewing revision history requires edit access. The lesson is to make version history explicit and predictable. If Dropzone auto-deletes old versions, students need to know before it happens.

**Design implications for Dropzone:**

- Treat the class Library as the canonical index, not a view over scattered folders.
- Store the binary and the metadata together. A link-only file is not persistent.
- Inherit permissions from class membership; add explicit uploader/admin capabilities on top.
- Show storage usage and limits before the upload fails.
- Keep versions, soft-delete, and restore from day one.
- Do not require students to understand buckets, folders, or storage providers.

### 3.4 File comments and live chat

**Google Docs.** Comments support @mentions, replies, resolve/reopen, comment history, filters, and action items. A commenter can participate without edit access. The lesson is that comments need their own permission level and a clear "done" state. Not every comment should become an email.

**Figma.** Comments are pinned to a point or region on the canvas, can be viewed in a sidebar, grouped into clusters, reacted to, marked unread, and resolved. Figma also has cursor chat: live, temporary messages anchored to a cursor. The lesson is that contextual comments and lightweight presence solve different jobs. Dropzone should not force every conversation into one surface.

**Slack.** Channels carry the main conversation; threads keep replies attached to a message; Unreads and Activity provide catch-up; Recap summarizes what happened while someone was away. The lesson is that chat works when it is bounded and when unread state is trustworthy. The thing to avoid is the firehose: too many channels, too many notification settings, and no clear place to stop.

**Discord and Teams.** Discord's Inbox combines mentions and unreads, supports mark-as-read, and expires mentions after seven days. Teams has an Activity feed, quick views for mentions and followed threads, and missed-activity emails. The lesson is that read state and filtering are product features, not implementation details.

**Design implications for Dropzone:**

- Comments are durable, anchored, and resolvable.
- Chat is live, class-scoped, and intentionally narrower than Slack.
- Do not ship DMs in the MVP. Class chat plus file comments is enough, and DMs create a harassment surface.
- One level of replies is enough. Deep nesting makes mobile unreadable.
- Every mention should produce an in-app notification; email is a fallback, not the primary surface.
- Presence and typing indicators should be subtle and optional.

### 3.5 What you missed

**Slack.** Unreads collects unread messages; Activity is a chronological notification feed with filters; Recap gives a daily summary of channels a person wants to keep up with, including sources. The lesson is that "catch up" is a separate job from "browse everything".

**Microsoft Teams.** The Activity feed summarizes mentions, replies, reactions, and other events, retains notifications for a limited period, and supports missed-activity emails and quick views. The lesson is that a catch-up surface needs retention rules and a digest path for people who have been away.

**Discord.** The Inbox has Mentions and Unreads tabs, mark-as-read, and mention expiry. The lesson is that an explicit read model is required. Without it, "new" becomes decorative.

**Instagram.** "You're All Caught Up" appears when a person has seen every post from the last two days. The lesson is that an end state is valuable. People should know when they are done, not be pushed into an endless feed.

**Design implications for Dropzone:**

- "What you missed" is personal, not the class-wide Activity feed.
- Use a last-seen watermark and a clear "since your last visit" cutoff.
- Prioritize mentions and replies over generic uploads.
- Cap the list. Show a summary and a "see older" path instead of an infinite scroll.
- End with "You're all caught up" and no suggested content.
- Offer a weekly digest for people who do not open the app every day.

### 3.6 Contribution badges

**Stack Overflow.** Badges are earned by measurable numeric goals, grouped into bronze, silver, and gold, and are intended to teach new users and encourage positive community behavior. The lesson is that criteria must be legible and that tiers can create a long-term path. The thing to avoid is badge inflation: hundreds of badges, many of which reward volume rather than quality.

**GitHub.** The profile shows a contribution graph and achievements, with privacy controls for private contributions. The lesson is that recognition belongs on a profile and needs visibility controls. The thing to avoid is turning a contribution graph into a public scoreboard.

**Duolingo.** Achievements celebrate milestones and personal records, and streaks are a major retention mechanic. Duolingo has also found that giving learners a break (for example, streak freezes and weekend amulets) improves long-term retention. The lesson is that recognition can motivate, but loss aversion and daily pressure backfire for many people.

**Research note.** A 2026 CHI study of virtual rewards in gamified learning found that rewards can support intrinsic motivation when the experience also supports autonomy and competence. That argues for badges that recognize mastery and helping, not badges that punish absence or reward raw activity.

**Design implications for Dropzone:**

- Start with a small, curated badge set. Six is better than sixty.
- Gate quality: a file must survive, be opened, and spark discussion; a comment must be marked helpful by someone else.
- No leaderboard, no streak, no badge decay, no "you lost your badge" messaging.
- Show progress and evidence ("3 of 5 helpful replies").
- Let students hide their badge case.
- Revoke badges earned through abuse or deleted content.
- Treat badges as recognition, not as a score that determines status.

---

## 4. Feature 1: In-app persistent files

### 4.1 Problem

Files are the reason students open a class workspace. Today, Dropzone stores only file metadata in the browser. A student cannot upload a real PDF, open it on another device, or trust that it will still be there next week. Without persistent files, comments, catch-up, and badges all sit on top of demo objects.

### 4.2 Goals

- Every uploaded file is stored once and available to every member of the class, on any device.
- Students can find a file quickly by title, subject, type, uploader, or extracted text.
- Students can preview common class formats without downloading first.
- Uploaders and admins can replace, delete, restore, and audit files.
- The Library becomes the canonical source of truth, not a browser cache.
- File events feed activity, catch-up, and future recognition.

### 4.3 Non-goals for this phase

- Full Google Docs-style co-editing.
- Syncing with Google Drive, OneDrive, or Dropbox.
- Offline editing.
- Unlimited storage or public sharing outside the class.
- AI summarization of file contents.
- Native mobile apps.

### 4.4 User stories

- As a class member, I can upload a PDF, slide deck, image, or note and see it in the Library immediately.
- As a class member, I can open a file on my phone and preview it without downloading it first.
- As a class member, I can search for a file by title, subject, or uploader and get a relevant result.
- As a class member, I can see who uploaded a file, when it was updated, and how large it is.
- As an uploader, I can replace a file with a new version without losing the old one.
- As an uploader or class admin, I can delete a file and restore it within a recovery window.
- As a class admin, I can see storage usage, remove inappropriate files, and review an audit trail.
- As a returning student, I can open the same file I saw last week and know it is the latest version.

### 4.5 Where it lives in the product

| Surface | Change |
|---|---|
| Home | Document cards read from the server. Upload uses the real flow. |
| Library | Canonical index: subject groups, type filters, sort, search, storage meter for admins. |
| File detail | Real preview, metadata, download, replace, delete, copy link, version history. |
| Upload dialog | Drag and drop, title, subject, description, progress, validation, retry. |
| Admin | Trash, restore, storage usage, reported files, audit log. |
| Activity | File events become real server events. |

### 4.6 Requirements

#### P0 - required for launch

- Authentication and class membership checks on every request.
- Upload via a short-lived signed URL to object storage.
- Metadata persisted in the database.
- Allowed types: PDF, PNG, JPG, DOCX, PPTX, TXT, MD. Reject executables and unknown binaries.
- Default limits: 100 MB per file and 5 GB per class, configurable. Warn at 80%.
- PDF and image preview; unsupported types fall back to metadata plus download.
- Library backed by server data with pagination, search, subject filter, type filter, and sort.
- File permissions: class members can view; uploader and admins can replace or delete; admins can restore.
- Soft delete with a 30-day trash and a purge job.
- Virus scan before a file becomes visible to the class.
- Audit events for upload, replace, delete, restore, and download.
- Clear error states for oversized, unsupported, interrupted, quarantined, and quota-exceeded uploads.
- Activity event emitted on upload, replace, and delete.

#### P1 - fast follow

- Version history with restore.
- DOCX/PPTX preview via a conversion worker.
- Extracted text and full-text search.
- Bookmarks or "save for later".
- Bulk upload and drag-and-drop multiple files.
- Duplicate detection using checksum, with a "use existing file" option.
- Download all files for a subject.
- Link previews with metadata and a warning about link rot.

#### P2 - later

- OCR for scanned PDFs.
- Import from Google Drive or OneDrive.
- Offline downloads.
- AI-generated file summaries with citations.
- Per-file analytics for uploaders.

### 4.7 Data model

| Table | Key fields | Notes |
|---|---|---|
| `files` | `id`, `class_id`, `title`, `description`, `subject`, `mime_type`, `size_bytes`, `storage_key`, `checksum`, `uploader_id`, `current_version`, `status`, `created_at`, `updated_at`, `deleted_at` | One row per logical file |
| `file_versions` | `id`, `file_id`, `version`, `storage_key`, `size_bytes`, `checksum`, `uploader_id`, `created_at`, `note` | Immutable versions; current version points to one |
| `file_events` | `id`, `file_id`, `actor_id`, `type`, `metadata`, `created_at` | Upload, view, download, replace, delete, restore |
| `storage_usage` | `class_id`, `bytes_used`, `bytes_limit`, `updated_at` | Updated asynchronously |
| `file_reports` | `id`, `file_id`, `reporter_id`, `reason`, `status`, `created_at` | Admin moderation queue |

Suggested enums:

- `files.status`: `uploading`, `scanning`, `active`, `quarantined`, `deleted`.
- `file_events.type`: `uploaded`, `viewed`, `downloaded`, `replaced`, `deleted`, `restored`.
- `file_reports.status`: `open`, `upheld`, `dismissed`.

### 4.8 Permissions

| Action | Class member | Uploader | Class admin |
|---|---|---|---|
| View and download active file | Yes | Yes | Yes |
| Comment on file | Yes | Yes | Yes |
| Upload new file | Yes | Yes | Yes |
| Edit title/description/subject | No | Yes | Yes |
| Replace with new version | No | Yes | Yes |
| Delete file | No | Yes | Yes |
| Restore deleted file | No | No | Yes |
| View audit log | No | Own file only | Yes |
| Manage reported files | No | No | Yes |

Enforce these on the server. The client can hide buttons, but hiding is not security.

### 4.9 Upload flow

1. Student selects a file and fills in title, subject, and optional description.
2. Client asks the server for an upload session and signed URL.
3. Client uploads directly to object storage with progress and retry.
4. Server verifies size, MIME type, checksum, and quota.
5. File goes to a quarantine prefix and is scanned.
6. On success, the server promotes the object, creates the `files` row, and emits `file.uploaded`.
7. The Library updates; the uploader sees a success state with "Open file" and "Share to chat" actions.
8. On failure, the student sees a specific reason and a retry action. The draft metadata is preserved.

### 4.10 Storage and backend notes

- Use Postgres for metadata and object storage for binaries. A CDN with signed URLs keeps downloads fast without making files public.
- Prefer direct-to-storage uploads. Do not proxy large files through the Next.js server.
- Validate MIME type on the server, not just by extension.
- Use a checksum to deduplicate within a class. If the same file already exists, offer to link to it instead of storing another copy.
- Generate thumbnails and text extracts in a background worker, not in the request path.
- Clean up abandoned upload sessions and orphaned objects on a schedule.
- Keep the storage provider behind an interface so the team can change vendors without rewriting product code.
- For the current prototype, do not attempt to recover old binaries from `localStorage`; they were never stored. Offer a one-time "re-upload your local files" prompt and import metadata as drafts where useful.

### 4.11 Edge cases

- File with the same name already exists.
- Zero-byte file or file that fails MIME sniffing.
- File exceeds per-file or per-class quota.
- Upload interrupted; user closes the tab.
- File is flagged by the virus scanner.
- Uploader leaves the class or deletes their account.
- Class is archived or deleted.
- Admin deletes a file that has comments.
- Two admins replace the same file at once.
- A deleted file is linked from an old comment or activity item.
- A member's access is revoked while they have a signed URL open. Keep signed URLs short-lived.
- Time zone differences in "updated" labels.

### 4.12 Metrics

- Upload success rate (target: > 95%).
- Upload completion time for a 10 MB file (target: p95 under 10 seconds on a typical campus connection).
- Time from upload to first successful preview.
- Percentage of active files opened by at least one other member within 7 days.
- Search success rate: search followed by a file open.
- Repeat file reuse: files opened on 3 or more distinct days.
- Storage used per active class; percentage of classes above 80%.
- Restore rate and delete rate.
- Upload error rate by reason.

### 4.13 Acceptance criteria

- A student can upload a PDF on one device and open it on another device after signing in.
- A class member who is not the uploader cannot delete or replace the file.
- A class admin can delete a file, see it in trash, and restore it.
- A file that fails the virus scan never appears in the Library.
- An upload that exceeds the class quota is rejected before the binary is stored.
- Search returns a file by title, subject, and uploader within 500 ms for a class with 500 files.
- Every upload, replace, delete, and restore produces an audit event.
- The Library still works with JavaScript disabled for the initial list? (If SSR is used, the first page should render; interactive filters can require JS.)

---

## 5. Feature 2: File comments and live chat

### 5.1 Problem

The current document viewer has local comments and annotations, but they are isolated to one browser. There is no way to reply to a classmate, mention someone, resolve a question, or coordinate in real time. Students end up using WhatsApp, Discord, or group chats that are disconnected from the file.

### 5.2 Goals

- Discussion attached to the exact file and, where useful, the exact page.
- A lightweight class chat for quick coordination.
- Real-time delivery, trustworthy unread state, and mentions.
- Moderation tools that let class admins keep the space safe.
- A clear separation between durable comments and live chat.

### 5.3 Non-goals for this phase

- Direct messages between students.
- Voice and video calls.
- Unlimited channels or server-style community features.
- Deeply nested threads.
- AI moderation or automatic bans.
- Read receipts for every chat message.
- Rich text editing beyond basic formatting.

### 5.4 User stories

- As a class member, I can comment on a file and see replies from classmates.
- As a class member, I can mention a classmate so they get a notification.
- As a file uploader, I can mark a comment thread as resolved.
- As a class member, I can react to a comment instead of writing "thanks".
- As a class member, I can join the class chat and see recent messages.
- As a class member, I can reply in a thread so the main channel stays readable.
- As a class member, I can see where I left off and jump back to the latest message.
- As a class admin, I can remove a message or file comment that breaks class rules.
- As a class member, I can mute a noisy thread or the class chat.

### 5.5 Where it lives in the product

| Surface | Change |
|---|---|
| File detail | Tabs or sections for Preview and Discussion. Comments show author, time, replies, reactions, resolve. |
| Document viewer | Existing annotations become anchored comments/notes rather than a separate local list. |
| Sidebar | New "Class chat" item with an unread count. |
| Notifications | In-app notification center plus email fallback. |
| Members | Optional presence indicator; no read receipts. |
| Admin | Report queue, remove/hide, audit log. |

### 5.6 Comments vs chat

This distinction should be explicit in the UI and the data model.

| Dimension | File comments | Class chat |
|---|---|---|
| Purpose | Discuss a specific resource | Quick class coordination |
| Lifetime | Lives with the file | Lives for the class term |
| Structure | Threads attached to a file or page | Chronological channel with optional threads |
| Resolution | Can be resolved and reopened | No resolution; messages can be edited or deleted |
| Notifications | Mentions, replies, followed threads | Mentions and replies; not every message |
| Search | Searchable by file and text | Searchable by channel and text |
| Signal | High context, lower volume | Higher volume, lower context |

Do not merge these into one feed. Students need to know whether they are discussing a file or talking in the class channel.

### 5.7 Requirements

#### P0 - comments

- Create top-level comment and one level of replies.
- Edit and delete your own comment; admins can remove any comment.
- @mention class members with autocomplete.
- Resolve and reopen a thread.
- Emoji reactions with one reaction per user per comment.
- "Helpful" reaction, used later for badges.
- Unread markers and a per-file comment count.
- Pagination or cursor-based loading.
- Sanitize content; no raw HTML.
- Report a comment with a reason.
- Notify mentioned users and thread participants.
- Audit events for create, edit, delete, resolve, and report.

#### P0 - chat

- One default class channel per class. Additional channels are P1.
- Send, edit, and delete your own messages.
- Reply in a thread; show a reply count in the main channel.
- Attach a file from the Library or upload a new one.
- Typing indicator and online/away presence.
- Unread divider, unread count, and "jump to present".
- Mark channel as read; mark all as read.
- Rate limiting and duplicate-send protection.
- Report a message; admin removal.
- Mute the channel.

#### P1

- Multiple topic channels per class, created by admins.
- File-level subscribe/mute.
- Pinned messages and pinned files.
- Search across comments and chat.
- Notification preferences per class.
- Mention autocomplete across the class.
- "Save for later" on chat messages.
- Presence controls ("appear offline").
- Comment drafts that survive navigation.

#### P2

- Voice notes.
- Rich text and code blocks.
- AI thread summaries with citations.
- Direct messages, only if the safety model is designed first.
- Read receipts, opt-in only.
- Moderation automation with human review.

### 5.8 Data model

| Table | Key fields | Notes |
|---|---|---|
| `comments` | `id`, `file_id`, `author_id`, `parent_id`, `body`, `anchor_type`, `anchor_page`, `anchor_quote`, `resolved_at`, `resolved_by`, `created_at`, `updated_at`, `deleted_at` | One level of replies; anchor optional |
| `comment_reactions` | `comment_id`, `user_id`, `reaction`, `created_at` | Unique per user/comment/reaction |
| `chat_channels` | `id`, `class_id`, `name`, `created_by`, `created_at`, `archived_at` | Default channel created with the class |
| `chat_messages` | `id`, `channel_id`, `author_id`, `parent_id`, `body`, `created_at`, `edited_at`, `deleted_at` | Thread replies use `parent_id` |
| `chat_attachments` | `message_id`, `file_id`, `created_at` | Link to Library files |
| `read_states` | `user_id`, `object_type`, `object_id`, `last_read_at` | Comments, chat channels, catch-up |
| `notifications` | `id`, `user_id`, `type`, `object_type`, `object_id`, `actor_id`, `read_at`, `created_at` | In-app notification record |
| `reports` | `id`, `object_type`, `object_id`, `reporter_id`, `reason`, `status`, `created_at` | Shared moderation queue |
| `mentions` | `comment_id` or `message_id`, `mentioned_user_id`, `created_at` | For notification fan-out |

### 5.9 Real-time behavior

- Use a managed real-time service or Postgres real-time subscriptions. Do not build a custom WebSocket fan-out service for the MVP.
- Channels: `class:{id}:chat`, `file:{id}:comments`, `user:{id}:notifications`.
- Authenticate the subscription with the same session and class membership check as the API.
- Use server timestamps and monotonic message IDs for ordering.
- Optimistic UI for sending, with `pending`, `sent`, and `failed` states. Retry preserves order.
- On reconnect, fetch messages after the last known ID, then resume the subscription.
- Deduplicate by client-generated idempotency key.
- Presence is best-effort. Do not block sending on presence.
- If real-time fails, fall back to polling every 10-15 seconds and show a subtle "reconnecting" state.

### 5.10 Threading and notification rules

- Comments: one level of replies. Deeper replies are flattened into the thread with a quote.
- Chat: main channel plus optional threads. Thread replies do not clutter the main channel.
- Immediate in-app notification for:
  - a direct @mention;
  - a reply to your comment or thread;
  - a reply to a chat message you started.
- Digest notification for:
  - new comments on a file you follow;
  - new files in subjects you engage with;
  - reactions to your contributions.
- Do not notify for every chat message. Unread counts are enough.
- Respect quiet hours and per-class mute.
- Email fallback only if the user has been offline for more than 10 minutes and has not disabled email.
- Batch notifications to avoid a burst of one email per comment.

### 5.11 Moderation and safety

- Report reasons: spam, harassment, inappropriate content, copyright, other.
- Admin queue with context: message, author, channel/file, timestamp, previous reports.
- Actions: hide, delete, mute author for 24 hours, escalate to school admin.
- Audit every moderation action.
- Rate-limit new accounts and repeated senders.
- No DMs in the MVP. This is a deliberate safety decision.
- Class join codes are not a security boundary. Membership must be authenticated and server-checked.
- Add a clear class code of conduct during onboarding.
- Consider a profanity filter as a P2 assist, not an automatic ban.

### 5.12 Metrics

- Percentage of active files with at least one comment.
- Median time to first reply on a file comment.
- Percentage of comment threads resolved.
- Weekly active commenters and weekly active chat users.
- Messages per active chat user per day; watch for runaway growth.
- Unread backlog at the start of a session.
- Notification click-through and mute/opt-out rate.
- Report rate per 1,000 messages.
- 7-day and 30-day return rate for users who participate in comments or chat.

### 5.13 Acceptance criteria

- A comment posted by one student appears for another student without a page refresh.
- A mentioned student receives an in-app notification and can open the exact comment.
- A thread can be resolved and reopened; resolved threads are hidden by default but searchable.
- A student cannot edit or delete another student's comment.
- A class admin can remove a comment or chat message and see it in the audit log.
- A chat message sent while offline is queued, retried, and not duplicated.
- Unread counts survive a refresh and match the read state on another device.
- A muted channel produces no notifications but still shows an unread count.
- Reporting a message creates an admin queue item without exposing the reporter to the reported user.

---

## 6. Feature 3: What you missed

### 6.1 Problem

The current Activity page is a class-wide feed. It does not answer the question a returning student actually has: "What changed since I was last here, and what needs me?" Without a personal catch-up view, important replies and deadlines get buried under uploads.

### 6.2 Goals

- Give returning students a personal summary since their last visit.
- Prioritize items that need a response or have a deadline.
- Make the end state explicit: "You're all caught up."
- Offer a digest for students who do not open the app daily.
- Reduce notification fatigue by replacing noisy alerts with a bounded summary.

### 6.3 Non-goals for this phase

- An infinite feed or algorithmic discovery.
- Suggested content from outside the class.
- AI-generated summaries without citations.
- Read receipts that tell other students when you read something.
- A public "most active" ranking.

### 6.4 User stories

- As a returning student, I can see what changed since my last visit in under a minute.
- As a student, I can see mentions and replies before generic uploads.
- As a student, I can see deadlines that are coming up in the next week.
- As a student, I can mark an item as read or mark everything as caught up.
- As a student, I can open the source of any item directly.
- As a student who was away for two weeks, I get a summary, not a 200-item backlog.
- As a student, I can choose a weekly digest instead of checking the app every day.

### 6.5 Where it lives in the product

| Surface | Change |
|---|---|
| Home | "While you were away" card with 3-5 prioritized items and a "See all" link. |
| New `/catch-up` route | Full personal catch-up view with sections and filters. |
| Activity | Remains the class-wide feed; add a link to "My catch-up". |
| Notifications | In-app notification center plus digest email. |
| Settings | Digest frequency, quiet hours, per-class mute. |

### 6.6 Catch-up model

Use deterministic priority buckets for the MVP. Do not start with machine learning.

| Priority | Item type | Why it ranks here | Example |
|---|---|---|---|
| 1 | Direct mention or reply to you | Someone is waiting on you | "Priya mentioned you in Binary Trees" |
| 2 | Deadline due within 7 days | Time-sensitive | "AOA assignment due Friday" |
| 3 | New file in a subject you engage with | Likely useful | "New notes in Data Structures" |
| 4 | New comment on a file you uploaded or commented on | Follow-up on your work | "Two replies on your DBMS notes" |
| 5 | Reaction or recognition on your contribution | Lightweight feedback | "3 classmates found your comment helpful" |
| 6 | Other class activity | Context, lowest priority | "5 new files this week" |

Rules:

- Cap the initial list at 20 items.
- Collapse similar events: "3 new comments on Binary Trees" rather than three rows.
- Never show your own actions.
- Never show muted files or channels.
- Never show deleted content.
- Do not show more than three items for the same file in the first view.
- Label the reason for each item: "mentioned you", "due Friday", "new in Data Structures".
- Show a count summary at the top: "4 replies, 2 deadlines, 6 new files."
- If there is nothing, show a positive empty state, not filler content.

### 6.7 Read state

- `last_catchup_viewed_at`: the last time the student opened the catch-up view.
- `last_digest_sent_at`: the last digest sent to the student.
- Per-object read state for comments, files, and chat channels.
- Opening an item marks it read; do not mark items read on scroll alone.
- "Mark all as caught up" sets the watermark to now and offers a 5-second undo.
- A student can mark an individual item unread to return to it later.
- If the student has been away for more than 14 days, show a 14-day summary and a "View older" link. Do not render an unbounded list.
- Use the student's time zone for "today", "yesterday", and digest delivery.

### 6.8 Digest

- Default: weekly, Monday morning local time.
- Options: daily, weekly, off.
- Contents: 5 items maximum, plus counts by category.
- Every item links to the source.
- No digest if there is nothing meaningful.
- Do not send a digest if the student already caught up in the app that day.
- Include a one-click "mute this class" link.

### 6.9 Requirements

#### P0

- Last-seen watermark and per-item read state.
- Home catch-up card with prioritized items.
- `/catch-up` page with sections, counts, and deep links.
- Mark item read, mark all caught up, undo.
- Mute file/class from the catch-up item.
- Empty "You're all caught up" state.
- Server-generated summary counts.
- Deleted and unauthorized content filtered out.

#### P1

- Weekly digest email with preferences.
- Filter by class, category, and unread only.
- "Save for later" on catch-up items.
- Per-class digest settings.
- "Catch up on this class" shortcut from the class switcher.

#### P2

- AI summary of long threads with citations.
- Push notifications for mentions only.
- Custom digest days and times.
- "What you missed" for a specific date range.

### 6.10 Data model

| Table | Key fields | Notes |
|---|---|---|
| `catchup_events` | `id`, `user_id`, `class_id`, `event_id`, `priority`, `reason`, `read_at`, `created_at` | Materialized per-user feed |
| `read_watermarks` | `user_id`, `scope_type`, `scope_id`, `last_read_at` | Catch-up, class, file, channel |
| `digest_preferences` | `user_id`, `frequency`, `day`, `time`, `timezone`, `enabled` | Weekly/daily/off |
| `digest_runs` | `id`, `user_id`, `sent_at`, `item_count`, `status` | Audit and dedupe |

`catchup_events` can be generated from the activity event stream. The event stream remains the source of truth; the catch-up table is a read model that can be rebuilt.

### 6.11 Metrics

- 7-day return rate for students who received a catch-up card.
- Catch-up card open rate.
- Items opened per catch-up session.
- Percentage of sessions ending in "all caught up".
- Digest open rate and click-through rate.
- Opt-out rate for digests and notifications.
- Time from first visit after absence to first meaningful action.
- Percentage of catch-up items that are mentions or deadlines (signal quality).

### 6.12 Acceptance criteria

- A student who was away for three days sees only events after their last visit.
- A mention appears above a generic upload.
- A deadline due tomorrow appears before a file uploaded yesterday.
- "Mark all as caught up" clears the badge and can be undone within five seconds.
- A deleted file never appears in catch-up.
- A muted class never appears in catch-up or digest.
- A student with no new activity sees "You're all caught up" and no suggested content.
- The weekly digest contains at most five items and links to each source.

---

## 7. Feature 4: Contribution badges

### 7.1 Problem

Dropzone has no way to recognize the students who share good notes, answer questions, or keep the class organized. Contributions are visible only as transient activity. Without recognition, helpful behavior depends on intrinsic motivation alone, and new members have no model for what good participation looks like.

### 7.2 Goals

- Recognize helpful, quality contributions.
- Make the criteria legible and the evidence inspectable.
- Give students a profile identity inside the class.
- Encourage repeat contribution without turning the class into a competition.
- Avoid rewarding volume, attendance, or presence.

### 7.3 Non-goals for this phase

- Leaderboards, ranks, or public scoring.
- Streaks or daily login rewards.
- Points, currency, or a marketplace.
- Badges for raw message count or file count alone.
- Public badges outside the class.
- Badges that decay or can be lost through inactivity.

### 7.4 User stories

- As a student, I can see which badges I have earned and why.
- As a student, I can see progress toward the next badge.
- As a classmate, I can see a member's badges on their profile.
- As a student, I can hide my badge case if I prefer not to display it.
- As a class admin, I can review and revoke a badge earned through abuse.
- As a new student, I can understand what kind of participation is valued.

### 7.5 Badge principles

1. **Earned, not assigned.** Every badge has a measurable criterion.
2. **Quality-gated.** A file must survive and be used; a comment must be marked helpful by someone else.
3. **Explainable.** Hovering or tapping a badge shows the exact evidence and date.
4. **Small set.** Start with six. Add more only after the pilot.
5. **No loss aversion.** Badges do not expire, and there is no streak to protect.
6. **Class-scoped.** Badges are visible only to members of that class.
7. **Revocable.** Abuse, deletion, or an upheld report can remove a badge.
8. **Opt-out.** A student can hide their badge case without losing the awards.

### 7.6 Draft badge catalog

These thresholds are placeholders for the pilot. Validate them with real class behavior before launch.

| Badge | Level | Criteria | What it recognizes |
|---|---|---|---|
| First Drop | Bronze | Publish your first file that stays live for 7 days | Getting started |
| Good Catch | Bronze | Write a comment that another member marks helpful | First helpful contribution |
| Conversation Starter | Bronze | Start a comment thread with 3 or more unique participants | Sparking discussion |
| Curator | Silver | Share 5 quality files | Sustained resource sharing |
| Anchor | Silver | Earn 10 helpful marks from 5 or more distinct classmates | Sustained help |
| Welcome Wagon | Silver | Be the first helpful reply to a new member's first post or upload | Inclusion |
| Cornerstone | Gold | Earn 25 helpful marks from 15 or more distinct classmates across 10 files | Long-term community contribution |
| Library Builder | Gold | Share 15 quality files | Long-term resource building |

**Quality file definition:** a file that stays published for at least 7 days, is opened by at least 10 unique classmates, receives at least 2 unique commenters, and has no upheld reports.

**Helpful definition:** a comment or reply that receives a "Helpful" reaction from a class member other than the author, or a thread the author participated in is resolved by someone else. Count distinct helpers, not reactions. Do not count self-reactions or reactions from the same person repeatedly.

Ship the six Bronze/Silver badges first. Add the two Gold badges after the pilot if the data shows healthy contribution patterns.

### 7.7 What not to reward

- Logging in every day.
- Number of messages sent.
- Number of files uploaded, without quality gates.
- Being the first to comment, regardless of content.
- Reactions received on low-effort messages.
- Inviting the most people.
- Any behavior that can be increased by spam.

### 7.8 Award engine

- Event-driven: evaluate criteria when a relevant event occurs (file published, helpful reaction, thread resolved, report upheld).
- Idempotent: an award is unique per user, badge, and class.
- Backfillable: if criteria or thresholds change, run a controlled backfill with an audit record.
- Evidence-linked: each award stores the event IDs and object IDs that justified it.
- Progress-aware: show "3 of 5 quality files" and "7 of 10 helpful marks".
- Revocable: if the underlying content is deleted or a report is upheld, re-evaluate.
- Rate-limited: no more than one award toast per session, and no toast during onboarding.

### 7.9 UI

| Surface | Behavior |
|---|---|
| Profile | Badge case with earned badges, dates, and hover/tap evidence. |
| Members | Small badge count or top badge next to the member; no ranking. |
| Comment/file | Subtle badge next to the author's name; do not clutter every row. |
| Award moment | Calm toast or card: "Good Catch earned. Priya marked your answer helpful." |
| Progress | "Next: 3 more helpful marks" with a simple progress bar. |
| Settings | "Show my badges to this class" toggle. |
| Admin | Badge audit, revoke action, report context. |

Do not use confetti on every award. Respect `prefers-reduced-motion`. The moment should feel like recognition, not a slot machine.

### 7.10 Data model

| Table | Key fields | Notes |
|---|---|---|
| `badge_definitions` | `id`, `key`, `name`, `description`, `level`, `criteria`, `icon`, `active` | Versioned definitions |
| `badge_awards` | `id`, `badge_id`, `user_id`, `class_id`, `awarded_at`, `evidence`, `revoked_at`, `revoked_reason` | Unique active award per user/badge/class |
| `badge_progress` | `user_id`, `badge_id`, `class_id`, `progress`, `updated_at` | Materialized for fast UI |
| `badge_events` | `id`, `award_id`, `type`, `metadata`, `created_at` | Award, revoke, backfill |

### 7.11 Anti-gaming rules

- Helpful marks must come from distinct class members.
- Self-marks, admin-only marks, and repeated marks from the same person do not count.
- A file must remain live for 7 days before it counts toward Curator or Library Builder.
- A comment must remain visible and not be reported before it counts.
- Per-day caps prevent rapid-fire awards.
- No badge for views, clicks, or login streaks.
- An upheld report triggers re-evaluation of related awards.
- Admins cannot award badges manually in the MVP; the system is the source of truth.

### 7.12 Metrics

- Percentage of active members with at least one badge after 30 days.
- Distribution of badges per member; watch for a long tail of zero and a small group with many.
- Repeat contribution rate after first award.
- Profile view rate from the Members page.
- Badge case opt-out rate.
- Reports or disputes related to badges.
- Gaming signals: sudden spikes in helpful marks, reciprocal marking, duplicate accounts.
- Retention of members who earn a badge vs those who do not (correlation, not causation).

### 7.13 Acceptance criteria

- A student earns First Drop only after their file has been live for 7 days.
- A helpful mark from the author does not count.
- A student can see the evidence for every badge they earned.
- A student can hide their badge case; the badges still exist in their account.
- An admin can revoke a badge with a reason; the action is audited.
- A deleted file removes progress toward Curator and Library Builder.
- No leaderboard, rank, or public score is shown anywhere in the product.
- Badge award toasts respect reduced motion and can be dismissed.

---

## 8. Cross-cutting technical plan

### 8.1 Recommended architecture

```
Next.js App Router
  -> Server actions / route handlers
  -> Postgres (metadata, RLS, full-text search)
  -> Object storage + CDN (file binaries)
  -> Managed realtime (chat, comments, presence)
  -> Background worker (scan, thumbnails, text extraction, email, badge evaluation)
  -> Email provider (digest and mention fallback)
```

The frontend stays Next.js 16 and React 19. The main change is that product data moves from `localStorage` to a server-backed data layer.

### 8.2 Auth and membership

- School SSO is ideal; magic-link email is an acceptable fallback for the pilot.
- A user can belong to multiple classes with different roles.
- Roles: `owner` (class creator), `admin` (teacher or trusted student), `member`.
- Class join codes are convenience, not authorization. The server checks membership on every request.
- Sessions are httpOnly, secure, same-site cookies.
- Add rate limits on join attempts, uploads, comments, and reports.

### 8.3 Permissions and security

- Use Postgres row-level security or an equivalent policy layer, plus server-side checks.
- Never trust a client-supplied `class_id`, `file_id`, or `user_id` without verifying access.
- Signed URLs are short-lived and scoped to one object.
- Virus scanning is mandatory before a file becomes visible.
- Sanitize all user-generated content; treat file names and descriptions as untrusted.
- Encrypt data in transit and at rest.
- Keep an audit log for file, comment, chat, and badge actions.
- Back up the database and test restore procedures.
- Define a retention policy before launch: for example, 30-day trash, one-year chat retention, class archive/export on request.
- Review privacy obligations for student data (FERPA, GDPR, or local equivalent) with the institution.

### 8.4 Notifications

- In-app notification center first.
- Email digest second.
- Push notifications only after the in-app experience is trusted.
- Use an outbox pattern so notifications are retried and not lost.
- Let users mute per class, per file, and per channel.
- Respect quiet hours.
- Batch low-priority notifications.
- Never send a notification for the user's own action.

### 8.5 Search

- P0: metadata search on title, subject, uploader, and description.
- P1: extracted text search for PDFs and documents.
- Use Postgres full-text search with a `tsvector` column; add a trigram index for partial titles.
- Enforce permissions in the search query.
- Do not index deleted or quarantined files.
- Add search analytics: query, result count, clicked result.

### 8.6 Accessibility

- WCAG 2.2 AA target.
- Full keyboard access for upload, comments, chat, catch-up, and badges.
- Visible focus states.
- Screen-reader labels for unread counts, resolve state, and badge evidence.
- Do not rely on color alone for unread or badge level.
- Respect `prefers-reduced-motion`.
- Test the chat and comment composers on mobile with a screen reader.
- Captions are out of scope because there is no video in this phase.

### 8.7 Performance

- Paginate Library and chat with cursor-based queries.
- Virtualize long comment and chat lists.
- Serve thumbnails, not full PDFs, in list views.
- Lazy-load previews.
- Use a CDN for downloads.
- Keep the first page of the Library server-rendered.
- Set budgets: p95 API latency under 300 ms for metadata; p95 realtime delivery under 2 seconds.

### 8.8 Observability

- Structured logs with request IDs.
- Error tracking for client and server.
- Metrics for upload success, realtime connection health, notification delivery, and badge evaluation.
- Alerts for storage quota, virus scan failures, and realtime disconnect spikes.
- A simple admin health page for the pilot.

### 8.9 Migration from the prototype

- Do not try to recover binaries from `localStorage`; they were never stored.
- On first sign-in, offer a one-time "Bring your local files" prompt that asks the student to re-upload.
- Import local deadlines, classes, and profile metadata where it is still useful.
- Keep the old local keys for one release as a fallback, then remove them.
- Do not show local demo activity as if it were real class history.

---

## 9. Delivery sequence

Estimates are indicative and assume one full-stack engineer plus design support. They are for planning, not commitments.

### M0 - Foundation

**Goal:** A real class with real users and one real file.

- Auth, sessions, class membership, roles.
- Postgres schema, migrations, RLS.
- Object storage and signed uploads.
- Feature flags and analytics.
- Basic admin and audit log.

**Exit criteria:** Five test users in one class can sign in, upload a file, and see it on another device.

**Size:** M

### M1 - Persistent files

**Goal:** The Library becomes the source of truth.

- Upload, scan, preview, download.
- Library search, filters, pagination.
- Delete, restore, quota, activity events.
- File detail page with real preview.

**Exit criteria:** 50 files across 10 users; no data loss across refresh, devices, or a server restart.

**Size:** L

### M2 - Comments

**Goal:** Discussion attached to files.

- Comment threads, replies, mentions, reactions.
- Resolve/reopen.
- Notifications and moderation.
- File comment counts on Library and Home.

**Exit criteria:** At least 20% of active files receive a comment during the pilot; a mention reaches the right person in under 2 seconds.

**Size:** M

### M3 - Chat and catch-up

**Goal:** Real-time coordination and a personal reason to return.

- Class chat with threads, presence, unread state, mute.
- Catch-up card and `/catch-up` page.
- Read watermarks and "all caught up".
- Weekly digest.

**Exit criteria:** Chat is used by at least 30% of weekly active members; at least 25% of returning users open catch-up; notification opt-out stays below 5%.

**Size:** L

### M4 - Badges

**Goal:** Recognition without competition.

- Badge definitions, award engine, progress, evidence.
- Profile badge case and member display.
- Anti-gaming and revocation.
- Backfill for pilot data.

**Exit criteria:** At least 30% of active members earn one badge; no leaderboard exists; badge-related reports stay below 1 per 1,000 active members.

**Size:** M

### Dependency map

| Feature | Depends on | Why |
|---|---|---|
| Persistent files | Auth, class membership, storage, database | No durable file without identity and storage |
| Comments | Files, auth, notifications | Comments need a stable file and a recipient |
| Chat | Auth, class membership, realtime | Chat needs identity and a channel |
| Catch-up | Activity events, read state, notifications | No catch-up without a trustworthy event stream |
| Badges | Files, comments, catch-up signals, audit | No quality recognition without contribution data |

### Recommended release gates

- Do not start comments until file upload and permissions are stable.
- Do not start chat until comment notifications are trustworthy.
- Do not start catch-up until activity events are server-side.
- Do not start badges until at least four weeks of real contribution data exists.

---

## 10. Measurement plan

### 10.1 North-star metric

**Weekly active class members who open or contribute to a class file.**

A member counts if they open a file, comment, upload, or add a deadline in the week. This ties the four features to the core job: find and use class resources.

### 10.2 Feature metrics

| Feature | Primary metric | Guardrail |
|---|---|---|
| Persistent files | % of active files opened by another member within 7 days | Upload failure rate < 2%; storage cost per active class |
| Comments | % of active files with a comment; median time to first reply | Report rate; notification opt-out |
| Chat | Weekly active chat users; messages per active user | Unread backlog; mute rate; report rate |
| Catch-up | Catch-up open rate; 7-day return rate | Digest opt-out; "nothing missed" rate |
| Badges | % of active members with a badge; repeat contribution | Gaming signals; badge disputes; opt-out |

### 10.3 Event taxonomy

| Event | Properties |
|---|---|
| `file_upload_started` | `class_id`, `mime_type`, `size_bucket` |
| `file_upload_succeeded` | `class_id`, `file_id`, `duration_ms` |
| `file_upload_failed` | `class_id`, `reason`, `size_bucket` |
| `file_viewed` | `class_id`, `file_id`, `source` |
| `file_downloaded` | `class_id`, `file_id` |
| `file_version_restored` | `class_id`, `file_id`, `version` |
| `comment_created` | `class_id`, `file_id`, `is_reply`, `has_mention` |
| `comment_resolved` | `class_id`, `file_id`, `thread_id` |
| `comment_helpful` | `class_id`, `file_id`, `comment_id` |
| `chat_message_sent` | `class_id`, `channel_id`, `is_thread_reply` |
| `chat_channel_read` | `class_id`, `channel_id`, `unread_count` |
| `catchup_viewed` | `class_id`, `item_count` |
| `catchup_item_opened` | `class_id`, `item_type`, `reason` |
| `catchup_marked_all_read` | `class_id`, `item_count` |
| `badge_awarded` | `class_id`, `badge_key`, `evidence_count` |
| `badge_case_viewed` | `class_id`, `source` |
| `notification_sent` | `type`, `channel` |
| `notification_clicked` | `type`, `channel` |
| `notification_muted` | `type`, `scope` |

### 10.4 Guardrails

- Notification opt-out below 5%.
- Report rate below 1 per 1,000 messages.
- Upload failure rate below 2%.
- p95 realtime delivery below 2 seconds.
- No more than one badge toast per session.
- No public ranking or leaderboard.
- Accessibility issues resolved before each release gate.

---

## 11. Risks and mitigations

| Risk | Why it matters | Mitigation |
|---|---|---|
| Chat becomes a firehose | Students mute it or leave | One default channel, threads, quiet defaults, no DMs, mute controls |
| Notification fatigue | The product becomes another inbox | In-app first, digest second, mentions only, per-class mute |
| Storage cost or abuse | A free class product can become expensive | Quotas, per-file limits, checksum dedupe, lifecycle cleanup, admin visibility |
| Moderation burden | Harassment or inappropriate files damage trust | Reports, admin queue, audit log, code of conduct, no DMs |
| Privacy or compliance gaps | Student data is sensitive | Class-scoped access, RLS, retention policy, export/delete, institutional review |
| Realtime complexity | Chat feels broken when the network is bad | Managed realtime, optimistic UI, reconnect, polling fallback |
| Badge gaming | Recognition loses meaning | Quality gates, distinct helpers, no volume rewards, revocation |
| Empty-state problem | Badges or comments look dead before critical mass | Pilot with 2-3 active classes; seed with real files; hide empty badge cases |
| Migration confusion | Local demo data looks real | Clear one-time re-upload prompt; do not present local data as class history |
| Accessibility regressions | Some students cannot use the core flow | Keyboard and screen-reader tests in every milestone |

---

## 12. Open questions and decisions needed

### Product

- Is the primary user a student, a teacher, or both? The current UI implies a student-first class workspace, but admins need different tools.
- Should chat be one class channel, or one channel per subject? Recommendation: one default channel in M3, add subject channels only if the pilot asks.
- Are direct messages ever in scope? Recommendation: no for the next two quarters.
- Should students be able to create private study groups? Recommendation: not before moderation and membership are mature.
- What is the class lifecycle? Does a class archive at the end of term, and what happens to files and chat?

### Technical

- Which auth provider? School SSO, magic link, or both?
- Which backend? A managed Postgres/storage/realtime stack is the fastest path; a custom backend gives more control. Decide before M0.
- What are the real storage limits and pricing? The proposed 100 MB per file / 5 GB per class is a placeholder.
- What is the retention policy for chat, comments, versions, and audit logs?
- Do we need a background job runner for scanning, thumbnails, digests, and badge evaluation, or can the chosen platform handle it?
- What is the fallback if realtime is unavailable?

### Design and trust

- What does "helpful" mean to students? Test the label and the gesture before using it for badges.
- Should comments show "seen by" or read receipts? Recommendation: no in the MVP.
- Should badge cases be visible by default, or opt-in? Recommendation: visible within the class, with a hide option.
- Which moderation actions can a student admin take, versus a teacher?
- What is the code of conduct, and where does it appear during onboarding?

---

## Appendix A: Research sources

Accessed 2 December 2026. Official help documentation and product announcements were prioritized.

### Persistent files

- Google Classroom Help, "Open your Google Drive folder as a student": https://support.google.com/edu/classroom/answer/9751228
- Microsoft Learn, "Teams and SharePoint integration": https://learn.microsoft.com/en-us/SharePoint/teams-connected-sites
- Microsoft Support, "File storage in Microsoft Teams": https://support.microsoft.com/en-us/teams/files/file-storage-in-microsoft-teams
- Microsoft Learn, "Manage settings and permissions when SharePoint and Teams are integrated": https://learn.microsoft.com/en-us/sharepoint/manage-teams-sharepoint-experiences
- Notion Help, "File storage limits in Notion": https://www.notion.com/help/file-storage-limits-in-notion
- Notion Help, "Images, files & media in Notion": https://www.notion.com/help/images-files-and-media
- Google Drive Help, "Check activity & file versions": https://support.google.com/drive/answer/2409045
- Google Drive API, "Manage file revisions": https://developers.google.com/workspace/drive/api/guides/manage-revisions

### Comments and live chat

- Google Docs Editors Help, "Use comments, action items & emoji reactions": https://support.google.com/docs/answer/65129
- Google Docs Editors Help, "Suggest edits in Google Docs": https://support.google.com/docs/answer/6033474
- Figma Learn, "View and manage comments": https://help.figma.com/hc/en-us/articles/360041547593-view-and-manage-comments
- Figma Learn, "Add comments to files": https://help.figma.com/hc/en-us/articles/360041068574-add-comments-to-files
- Figma Learn, "Use cursor chat in Figma Design": https://help.figma.com/hc/en-us/articles/4403130802199-Use-cursor-chat-in-Figma-Design
- Slack Help, "View all your unread messages": https://slack.com/help/articles/226410907-View-all-your-unread-messages
- Slack Help, "Introducing the new Activity view in Slack": https://slack.com/help/articles/46751260742035-Introducing-the-new-Activity-view-in-Slack
- Discord Support, "Inbox FAQ": https://support.discord.com/hc/en-us/articles/360045027712-Inbox-FAQ
- Microsoft Support, "Catch up on channel messages in Microsoft Teams": https://support.microsoft.com/en-us/teams/teams-channels/catch-up-on-channel-messages-in-microsoft-teams

### What you missed

- Slack Help, "Guide to AI features in Slack" (Recap): https://slack.com/help/articles/25076892548883-Guide-to-AI-features-in-Slack
- Slack Help, "Triage notifications in the Activity tab": https://slack.com/help/articles/19693583638803-Triage-notifications-in-the-Activity-tab
- Microsoft Support, "Explore the Activity feed in Microsoft Teams": https://support.microsoft.com/en-us/teams/notifications-settings/explore-the-activity-feed-in-microsoft-teams
- Microsoft Support, "Manage notifications in Microsoft Teams" (missed activity emails): https://support.microsoft.com/en-us/teams/notifications-settings/manage-notifications-in-microsoft-teams
- Microsoft Learn, "Designing activity feed notifications": https://learn.microsoft.com/en-us/microsoftteams/platform/concepts/design/activity-feed-notifications
- Instagram, "Introducing 'You're All Caught Up' in Feed": https://about.instagram.com/blog/announcements/introducing-youre-all-caught-up-in-feed
- Discord Support, "Inbox FAQ": https://support.discord.com/hc/en-us/articles/360045027712-Inbox-FAQ

### Contribution badges

- Stack Overflow Help, "What are badges?": https://stackoverflow.com/help/what-are-badges
- Stack Overflow Help, "Badges": https://stackoverflow.com/help/badges
- Stack Overflow Blog, "Stack Overflow badges explained": https://stackoverflow.blog/2021/04/12/stack-overflow-badges-explained
- GitHub Docs, "Contributions on your profile": https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile
- GitHub Docs, "Profile reference" (Achievements and badges): https://docs.github.com/en/account-and-profile/reference/profile-reference
- Duolingo Blog, "How to Earn Achievement Badges on Duolingo": https://blog.duolingo.com/achievement-badges
- Duolingo Blog, "How Streaks keep Duolingo learners committed to their language goals": https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals
- Duolingo Blog, "How Duolingo Leaderboards and Leagues Work": https://blog.duolingo.com/duolingo-leagues-leaderboards
- CHI 2026, "To reward or not reward: how the interpretation of virtual rewards affects intrinsic motivation in gamified learning": https://dl.acm.org/doi/full/10.1145/3772318.3791046

---

## Appendix B: One-page review checklist

Use this when reviewing the plan with design, engineering, and class admins.

- [ ] Files are stored in real storage, not `localStorage`, and survive device changes.
- [ ] Class membership is checked on the server for every file, comment, and chat action.
- [ ] Students can preview the formats they actually use (PDF, slides, images, notes).
- [ ] Upload errors are specific and recoverable; drafts are not lost.
- [ ] A class admin can remove a file and restore it.
- [ ] Comments are anchored to a file/page, mentionable, and resolvable.
- [ ] Chat is class-scoped, threaded, mutable, and has a clear unread state.
- [ ] There are no DMs in the MVP.
- [ ] Catch-up is personal, prioritized, capped, and ends with "You're all caught up."
- [ ] The weekly digest is opt-in, bounded, and source-linked.
- [ ] Badges have measurable criteria, quality gates, evidence, and no leaderboard.
- [ ] Students can hide their badge case.
- [ ] The plan includes moderation, retention, accessibility, and analytics.
- [ ] The pilot has a clear success metric and a rollback path.

---

*End of plan. This document is research and planning only; no application code or existing files were changed.*
