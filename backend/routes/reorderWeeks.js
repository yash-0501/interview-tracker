// PATCH /api/months/:id/weeks/reorder

const db = require("../db");
const { asIdList } = require("./helpers");

module.exports = (match, body) => {
  db.reorderWeeks(Number(match[1]), asIdList(body.order));
  return { ok: true };
};
