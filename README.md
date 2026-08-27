# Tracker

A self-hosted, general-purpose tracker: organize any plan into
trackers → sections → weeks → tasks, check things off as you go, and jot
notes on individual tasks. Multiple trackers live side by side, so you can
run separate plans (an interview prep plan, a reading list, a fitness
goal — whatever you're tracking) from one landing page. New trackers can
start blank or from a starter template.

Data is stored locally in a SQLite database file — nothing leaves your
machine.

## Requirements

- [Node.js](https://nodejs.org) 22.5 or later (the backend uses Node's
  built-in `node:sqlite` module, which needs this version or newer)

No other dependencies — no `npm install` required.

## Running it

```
npm start
```

Then open **http://localhost:5173** in your browser.

By default the server listens on port `5173`. To use a different port:

```
PORT=8080 npm start
```

## Project structure

The frontend is a single-page app — one `index.html`, no page reloads.
Navigation (landing ↔ a tracker ↔ its All tasks / Deleted tasks views) is
done with a small hash router (`#/`, `#/t/:id`, `#/t/:id/all`, `#/t/:id/deleted`).

```
tracker/
  backend/           Node HTTP server + SQLite data layer
    server.js          Static file server + request dispatcher (uses routes.js)
    routes.js            Route table — maps method + URL pattern to a handler in routes/
    routes/                One file per API route (e.g. routes/addTask.js, routes/deleteWeek.js)
      helpers.js              Small helpers shared by more than one route (e.g. asIdList)
    db.js               Schema, queries, one-time legacy-JSON import
    templates.js         Starter templates offered when creating a tracker
  frontend/          Everything served to the browser
    index.html          The single HTML shell (sidebar + main content area)
    css/styles.css
    js/
      api.js               fetch() wrappers for the REST API
      state.js              Shared in-memory state (current tracker, open weeks, route)
      router.js              Hash-based routing (parseRoute/navigate/onRouteChange)
      dnd.js                  Vanilla drag-to-reorder used by the overview
      actions.js               Task/week/month mutations — call the API, then re-render
      view-shared.js            Stats bar, shared by every tracker sub-view
      sidebar.js                 Left nav: back link, Overview/All/Deleted links, quick add-task
      view-landing.js             Tracker list + create (with template picker) + delete
      view-overview.js             Months → weeks → tasks accordion (drag-to-reorder, delete)
      view-all-tasks.js             Flat list of every non-deleted task
      view-deleted-tasks.js          Flat list of deleted tasks, with Restore
      main.js                         Router wiring — loads data, dispatches to a view
  data/              SQLite database file (gitignored, created on first run)
  FEATURES.md        What the app does, from a user's perspective
```

## Notes

- `node:sqlite` is still an experimental Node API, so you'll see an
  `ExperimentalWarning` printed on startup — this is expected and harmless.
- If you're upgrading from an older version of this app that stored a single
  tracker in `data/tracker-data.json`, that file is automatically imported
  into the database as your first tracker the next time you start the
  server, and the original file is renamed to `tracker-data.json.migrated`
  as a backup.
