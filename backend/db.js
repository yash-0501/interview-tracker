// SQLite-backed data layer: schema, one-time legacy-JSON migration, and query helpers.

const path = require("node:path");
const fs = require("node:fs");
const { DatabaseSync } = require("node:sqlite");
const { findTemplate } = require("./templates");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "trackers.db");
const LEGACY_JSON = path.join(DATA_DIR, "tracker-data.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec("PRAGMA foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS trackers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    subtitle TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS months (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tracker_id INTEGER NOT NULL REFERENCES trackers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS weeks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    month_id INTEGER NOT NULL REFERENCES months(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_id INTEGER NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    remark TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    deleted INTEGER NOT NULL DEFAULT 0
  );
`);

// Upgrade path for databases created before `position` existed: add the column
// and backfill it from each row's current id order (per parent), so existing
// sequences are preserved instead of collapsing to all-zero.
addPositionColumnIfMissing("months", "tracker_id");
addPositionColumnIfMissing("weeks", "month_id");
addPositionColumnIfMissing("tasks", "week_id");
addColumnIfMissing("tasks", "deleted", "deleted INTEGER NOT NULL DEFAULT 0");

function addPositionColumnIfMissing(table, parentColumn) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (columns.some((c) => c.name === "position")) return;

  db.exec(`ALTER TABLE ${table} ADD COLUMN position INTEGER NOT NULL DEFAULT 0`);

  const rows = db.prepare(`SELECT id, ${parentColumn} AS parent FROM ${table} ORDER BY ${parentColumn}, id`).all();
  const setPosition = db.prepare(`UPDATE ${table} SET position = ? WHERE id = ?`);
  const nextByParent = new Map();
  rows.forEach((row) => {
    const pos = nextByParent.get(row.parent) || 0;
    setPosition.run(pos, row.id);
    nextByParent.set(row.parent, pos + 1);
  });
}

function addColumnIfMissing(table, column, ddl) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (columns.some((c) => c.name === column)) return;
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
}

migrateLegacyJsonIfNeeded();

function migrateLegacyJsonIfNeeded() {
  const trackerCount = db.prepare("SELECT COUNT(*) AS n FROM trackers").get().n;
  if (trackerCount > 0) return;
  if (!fs.existsSync(LEGACY_JSON)) return;

  let legacy;
  try {
    legacy = JSON.parse(fs.readFileSync(LEGACY_JSON, "utf8"));
  } catch (e) {
    console.error("Could not parse legacy tracker-data.json, skipping migration:", e);
    return;
  }

  const tracker = createTracker(
    "Interview prep tracker",
    "Python fundamentals · DSA · system design · ML"
  );
  seedMonths(tracker.id, legacy.months || [], (t) => ({ done: !!t.done, remark: t.remark || "" }));

  const backupPath = LEGACY_JSON + ".migrated";
  fs.renameSync(LEGACY_JSON, backupPath);
  console.log(`Migrated legacy tracker-data.json into SQLite as tracker #${tracker.id}.`);
  console.log(`Old file backed up to ${backupPath}`);
}

function rowToTask(row) {
  return { id: row.id, text: row.text, done: !!row.done, remark: row.remark, deleted: !!row.deleted };
}

// A week counts as "won" once it has at least one task and every task in it is done.
function listTrackers() {
  const trackers = db.prepare("SELECT id, name, subtitle FROM trackers ORDER BY id").all();

  const taskTotals = db
    .prepare(
      `SELECT m.tracker_id AS trackerId,
              COUNT(t.id) AS total,
              COALESCE(SUM(t.done), 0) AS done
       FROM months m
       LEFT JOIN weeks w ON w.month_id = m.id
       LEFT JOIN tasks t ON t.week_id = w.id AND t.deleted = 0
       GROUP BY m.tracker_id`
    )
    .all();
  const taskTotalsByTracker = new Map(taskTotals.map((r) => [r.trackerId, r]));

  const weekTotals = db
    .prepare(
      `SELECT m.tracker_id AS trackerId, w.id AS weekId,
              COUNT(t.id) AS total,
              COALESCE(SUM(t.done), 0) AS done
       FROM months m
       JOIN weeks w ON w.month_id = m.id
       LEFT JOIN tasks t ON t.week_id = w.id AND t.deleted = 0
       GROUP BY w.id`
    )
    .all();
  const weekStatsByTracker = new Map();
  weekTotals.forEach((r) => {
    const stats = weekStatsByTracker.get(r.trackerId) || { weeksTotal: 0, weeksWon: 0 };
    stats.weeksTotal++;
    if (r.total > 0 && r.done === r.total) stats.weeksWon++;
    weekStatsByTracker.set(r.trackerId, stats);
  });

  return trackers.map((tr) => {
    const taskStats = taskTotalsByTracker.get(tr.id) || { total: 0, done: 0 };
    const weekStats = weekStatsByTracker.get(tr.id) || { weeksTotal: 0, weeksWon: 0 };
    return {
      id: tr.id,
      name: tr.name,
      subtitle: tr.subtitle,
      total: taskStats.total,
      done: taskStats.done,
      weeksTotal: weekStats.weeksTotal,
      weeksWon: weekStats.weeksWon,
    };
  });
}

function getTracker(id) {
  const tracker = db.prepare("SELECT id, name, subtitle FROM trackers WHERE id = ?").get(id);
  if (!tracker) return null;

  const months = db
    .prepare("SELECT id, title FROM months WHERE tracker_id = ? ORDER BY position, id")
    .all(id);
  months.forEach((month) => {
    const weeks = db
      .prepare("SELECT id, title FROM weeks WHERE month_id = ? ORDER BY position, id")
      .all(month.id);
    weeks.forEach((week) => {
      const tasks = db
        .prepare("SELECT * FROM tasks WHERE week_id = ? AND deleted = 0 ORDER BY position, id")
        .all(week.id);
      week.tasks = tasks.map(rowToTask);
    });
    month.weeks = weeks;
  });
  tracker.months = months;
  return tracker;
}

function nextPosition(table, parentColumn, parentId) {
  const row = db
    .prepare(`SELECT COALESCE(MAX(position), -1) AS maxPos FROM ${table} WHERE ${parentColumn} = ?`)
    .get(parentId);
  return row.maxPos + 1;
}

function createTracker(name, subtitle) {
  const res = db
    .prepare("INSERT INTO trackers (name, subtitle, created_at) VALUES (?, ?, ?)")
    .run(name, subtitle || "", new Date().toISOString());
  return { id: res.lastInsertRowid, name, subtitle: subtitle || "", months: [] };
}

function deleteTracker(id) {
  db.prepare("DELETE FROM trackers WHERE id = ?").run(id);
}

function addMonth(trackerId, title) {
  const position = nextPosition("months", "tracker_id", trackerId);
  const res = db
    .prepare("INSERT INTO months (tracker_id, title, position) VALUES (?, ?, ?)")
    .run(trackerId, title, position);
  return { id: res.lastInsertRowid, title, weeks: [] };
}

function addWeek(monthId, title) {
  const position = nextPosition("weeks", "month_id", monthId);
  const res = db
    .prepare("INSERT INTO weeks (month_id, title, position) VALUES (?, ?, ?)")
    .run(monthId, title, position);
  return { id: res.lastInsertRowid, title, tasks: [] };
}

function addTask(weekId, text) {
  const position = nextPosition("tasks", "week_id", weekId);
  const res = db
    .prepare("INSERT INTO tasks (week_id, text, done, remark, position) VALUES (?, ?, 0, '', ?)")
    .run(weekId, text, position);
  return { id: res.lastInsertRowid, text, done: false, remark: "" };
}

// Bulk-populates a tracker from a [{ title, weeks: [{ title, tasks: [...] }] }] tree.
// Each task entry may be a plain string or an object with a `text` field; taskFields(t)
// can return extra fields (done/remark) to apply after insertion, e.g. for migrated data.
function seedMonths(trackerId, months, taskFields = () => ({})) {
  months.forEach((m) => {
    const month = addMonth(trackerId, m.title);
    (m.weeks || []).forEach((w) => {
      const week = addWeek(month.id, w.title);
      (w.tasks || []).forEach((t) => {
        const text = typeof t === "string" ? t : t.text;
        const task = addTask(week.id, text);
        const extra = taskFields(t);
        if (extra && Object.keys(extra).length) updateTask(task.id, extra);
      });
    });
  });
}

function applyTemplate(trackerId, templateKey) {
  const template = findTemplate(templateKey);
  if (!template) return;
  seedMonths(trackerId, template.months);
}

function deleteMonth(id) {
  db.prepare("DELETE FROM months WHERE id = ?").run(id);
}

function deleteWeek(id) {
  db.prepare("DELETE FROM weeks WHERE id = ?").run(id);
}

function reorderMonths(trackerId, orderedIds) {
  const stmt = db.prepare("UPDATE months SET position = ? WHERE id = ? AND tracker_id = ?");
  orderedIds.forEach((id, index) => stmt.run(index, id, trackerId));
}

function reorderWeeks(monthId, orderedIds) {
  const stmt = db.prepare("UPDATE weeks SET position = ? WHERE id = ? AND month_id = ?");
  orderedIds.forEach((id, index) => stmt.run(index, id, monthId));
}

function reorderTasks(weekId, orderedIds) {
  const stmt = db.prepare("UPDATE tasks SET position = ? WHERE id = ? AND week_id = ?");
  orderedIds.forEach((id, index) => stmt.run(index, id, weekId));
}

function getTask(id) {
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  return row ? rowToTask(row) : null;
}

function updateTask(id, patch) {
  const fields = [];
  const values = [];
  if ("done" in patch) { fields.push("done = ?"); values.push(patch.done ? 1 : 0); }
  if ("remark" in patch) { fields.push("remark = ?"); values.push(patch.remark); }
  if (fields.length) {
    values.push(id);
    db.prepare(`UPDATE tasks SET ${fields.join(", ")} WHERE id = ?`).run(...values);
  }
  return getTask(id);
}

// Soft delete: tasks are flagged rather than removed, so they can be restored
// from the "Deleted tasks" view. They're excluded from every other query above.
function deleteTask(id) {
  db.prepare("UPDATE tasks SET deleted = 1 WHERE id = ?").run(id);
  return getTask(id);
}

function restoreTask(id) {
  db.prepare("UPDATE tasks SET deleted = 0 WHERE id = ?").run(id);
  return getTask(id);
}

// Flat, cross-week task listing for the "All tasks" / "Deleted tasks" views,
// each task annotated with which month/week it belongs to.
function listTasks(trackerId, { deleted }) {
  const rows = db
    .prepare(
      `SELECT t.id, t.text, t.done, t.remark, t.deleted,
              w.id AS weekId, w.title AS weekTitle,
              m.id AS monthId, m.title AS monthTitle
       FROM tasks t
       JOIN weeks w ON w.id = t.week_id
       JOIN months m ON m.id = w.month_id
       WHERE m.tracker_id = ? AND t.deleted = ?
       ORDER BY m.position, m.id, w.position, w.id, t.position, t.id`
    )
    .all(trackerId, deleted ? 1 : 0);

  return rows.map((row) => ({
    id: row.id,
    text: row.text,
    done: !!row.done,
    remark: row.remark,
    deleted: !!row.deleted,
    weekId: row.weekId,
    weekTitle: row.weekTitle,
    monthId: row.monthId,
    monthTitle: row.monthTitle,
  }));
}

module.exports = {
  listTrackers,
  getTracker,
  createTracker,
  deleteTracker,
  addMonth,
  addWeek,
  addTask,
  updateTask,
  deleteTask,
  restoreTask,
  listTasks,
  deleteMonth,
  deleteWeek,
  reorderMonths,
  reorderWeeks,
  reorderTasks,
  applyTemplate,
};
