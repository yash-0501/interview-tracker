// PATCH /api/trackers/:id/months/reorder

const db = require("../db");
const { asIdList } = require("./helpers");

module.exports = (match, body) => {
  db.reorderMonths(Number(match[1]), asIdList(body.order));
  return { ok: true };
};
