# Features

## Navigating around

The app is a single page — moving between the tracker list, a tracker's
overview, its All tasks view, and its Deleted tasks view never reloads the
page. Each of those has its own URL (`#/`, `#/t/:id`, `#/t/:id/all`,
`#/t/:id/deleted`), so the back/forward buttons and bookmarks/refresh all
work normally.

Opening any tracker shows a left sidebar with:

- **← All trackers** — back to the landing page.
- The tracker's name and subtitle.
- **Overview / All tasks / Deleted tasks** — links to the three views below,
  with the current one highlighted.
- **+ Add task** — add a task from anywhere, without opening a specific
  week's accordion first: pick a section, then a week, then type the task.

## Multiple trackers

The landing page (`index.html`) lists every tracker you've created, each as
a card showing its name, subtitle, task progress bar, and weeks-won count.

- **Create a tracker** — click "+ New tracker", give it a name, pick a
  starter template (or "Blank" to start empty), and optionally adjust the
  subtitle. The template dropdown fills in a suggested subtitle and, when
  created, pre-populates the tracker's sections/weeks/tasks — you can edit
  or delete any of it afterward.
- **Open a tracker** — click its card to go to its dedicated view.
- **Delete a tracker** — the × on a card removes it and everything in it
  (months, weeks, tasks) after a confirmation prompt. This can't be undone.

### Templates

Templates are just starting points — a "Blank" option (nothing pre-filled)
plus any others defined in `backend/templates.js`, currently an
"Interview prep (3-month plan)" template covering Python internals, DSA,
system design, and ML over 12 weeks. Applying a template only affects what
the new tracker starts with; nothing about it is special afterward — it's
an ordinary tracker you can reshape freely.

## Structure within a tracker

Each tracker is organized as:

```
Tracker
 └─ Section (e.g. "Month 1 — Python fundamentals")
     └─ Week (e.g. "Week 1: Memory model & object system")
         └─ Task (e.g. "Explain stack vs heap...")
```

- **+ Add new section** at the bottom of a tracker adds a section.
- **+ Add week to this section** adds a week.
- **+ Add task** adds a task to a week — when you add a new week, its
  add-task field opens automatically so you can start filling it in right
  away.

Sections, weeks, and tasks can all be deleted with the × next to them.
Deleting a section removes every week and task inside it; deleting a week
removes every task inside it. Both ask for confirmation first since they
can't be undone — this permanently removes the rows. Deleting a single task
doesn't ask for confirmation, because it isn't permanent: see below.

## Reordering (drag and drop)

Sections, weeks, and tasks can each be dragged into a new order using the
small grip handle (⋮⋮) next to them:

- Drag a section's handle (in its label row) to reorder sections.
- Drag a week's handle (in its header) to reorder weeks within their section.
- Drag a task's handle (next to its checkbox) to reorder tasks within their week.

Dragging only reorders items within their existing parent — you can't drag
a week into a different section, or a task into a different week. The new
order saves automatically, the same way any other edit does.

## Tasks

- Click the checkbox or the task text to mark it done/undone.
- Click into the note field under a task to jot a remark (what clicked,
  what didn't, what to revisit). Notes save automatically ~500ms after you
  stop typing.

## All tasks & Deleted tasks (trash)

Deleting a task is a **soft delete** — the task is flagged, not removed
from the database, and disappears from the overview and stats immediately
but isn't gone for good:

- **All tasks** (sidebar link) lists every non-deleted task in the tracker
  as a flat list, each labeled with its section and week, so you can see
  and act on everything without expanding the accordion. Checkbox, note,
  and delete all work the same as in the overview.
- **Deleted tasks** (sidebar link) is the trash — every task you've deleted,
  labeled the same way, with a **Restore** button that brings it back to
  right where it was. Nothing here is purged automatically; deleted tasks
  stay until you restore them (there's currently no permanent-delete action).

## Weeks won

A week counts as **won** once every task in it is marked done (and it has
at least one task). Won weeks get a "★ Won" badge next to their title.

The stats bar at the top of each tracker, and each tracker's card on the
landing page, shows a **Weeks won** count as `X/Y` — how many weeks are
fully complete out of the total. This is derived automatically from task
completion; there's no separate manual "mark as win" action.

## Progress at a glance

Each tracker page shows:

- **Tasks done** — completed tasks out of the total
- **Weeks won** — fully-completed weeks out of the total
- **Overall progress** — percentage of tasks done, also shown as a bar

The same numbers (task progress and weeks-won) appear on each tracker's
card on the landing page, so you can compare trackers without opening them.

## Persistence

Every change (checking a task, adding a week, editing a note, etc.) saves
to the backend immediately — there's no separate "save" step. A small
"Saved" flash confirms each write. Data lives in a local SQLite database
(see [README.md](README.md)), so it survives restarts and browser refreshes.

Which weeks are expanded/collapsed is remembered for the duration of a
page session (it resets on reload), so marking a task done inside an open
week doesn't collapse that week.
