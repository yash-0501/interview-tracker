// In-memory copy of the currently open tracker, plus small pure helpers over it.
// Every mutation goes through the API and then a full refetch (see actions.js /
// main.js's renderRoute) — there's no separate optimistic local-mutation state to
// keep in sync, which matters now that a task can appear in three different views
// (overview tree, all-tasks list, deleted-tasks list).

let data = null;
let currentRoute = null;

// `openWeeks` tracks which week ids are expanded in the overview so re-rendering
// never collapses them. `autoOpenTaskFormWeekId` is set right after a week is
// created so its add-task form opens automatically on the next render.
const openWeeks = new Set();
let autoOpenTaskFormWeekId = null;

// A week is a "win" once it has at least one task and every task in it is done.
function weekIsWon(week) {
  return week.tasks.length > 0 && week.tasks.every((t) => t.done);
}

function flatCounts() {
  let total = 0, done = 0, weeksTotal = 0, weeksWon = 0;
  data.months.forEach((m) => m.weeks.forEach((w) => {
    weeksTotal++;
    if (weekIsWon(w)) weeksWon++;
    w.tasks.forEach((t) => {
      total++;
      if (t.done) done++;
    });
  }));
  return { total, done, weeksTotal, weeksWon };
}

function flashSave() {
  const el = document.getElementById("save-flash");
  if (!el) return;
  el.classList.add("show");
  clearTimeout(flashSave._t);
  flashSave._t = setTimeout(() => el.classList.remove("show"), 900);
}
