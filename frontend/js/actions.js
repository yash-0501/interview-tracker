// All mutations: call the API, then re-render whatever view is currently on screen
// (renderRoute, defined in main.js, always refetches fresh data for a tracker route).

function addTask(weekId, text) {
  if (!text.trim()) return;
  api.addTask(weekId, text).then(() => {
    flashSave();
    renderRoute();
  });
}

function addWeek(monthId, title) {
  if (!title.trim()) return;
  api.addWeek(monthId, title).then((week) => {
    openWeeks.add(week.id);
    autoOpenTaskFormWeekId = week.id;
    flashSave();
    renderRoute();
  });
}

function addMonth(title) {
  if (!title.trim()) return;
  api.addMonth(data.id, title).then(() => {
    flashSave();
    renderRoute();
  });
}

function deleteWeek(weekId) {
  if (!confirm("Delete this week and all its tasks? This can't be undone.")) return;
  openWeeks.delete(weekId);
  api.deleteWeek(weekId).then(() => {
    flashSave();
    renderRoute();
  });
}

function deleteMonth(monthId) {
  if (!confirm("Delete this section and everything in it — all its weeks and tasks? This can't be undone.")) return;
  api.deleteMonth(monthId).then(() => {
    flashSave();
    renderRoute();
  });
}

function reorderMonths(orderedIds) {
  api.reorderMonths(data.id, orderedIds).then(() => {
    flashSave();
    renderRoute();
  });
}

function reorderWeeks(monthId, orderedIds) {
  api.reorderWeeks(monthId, orderedIds).then(() => {
    flashSave();
    renderRoute();
  });
}

function reorderTasks(weekId, orderedIds) {
  api.reorderTasks(weekId, orderedIds).then(() => {
    flashSave();
    renderRoute();
  });
}

function toggleTaskDone(taskId, done) {
  api.updateTask(taskId, { done }).then(() => {
    flashSave();
    renderRoute();
  });
}

// Remark edits don't trigger a re-render — the textarea already shows what was
// typed, and rebuilding the DOM mid-note-taking would be disruptive.
function updateTaskRemark(taskId, remark) {
  api.updateTask(taskId, { remark }).then(flashSave);
}

// Soft delete: the task moves to the "Deleted tasks" view, not gone for good.
function deleteTask(taskId) {
  api.deleteTask(taskId).then(() => {
    flashSave();
    renderRoute();
  });
}

function restoreTask(taskId) {
  api.restoreTask(taskId).then(() => {
    flashSave();
    renderRoute();
  });
}
