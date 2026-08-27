// PATCH /api/weeks/:id/tasks/reorder

const db = require("../db");
const { asIdList } = require("./helpers");

module.exports = (match, body) => {
  db.reorderTasks(Number(match[1]), asIdList(body.order));
  return { ok: true };
};
