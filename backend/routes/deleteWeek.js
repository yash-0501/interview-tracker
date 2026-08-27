// DELETE /api/weeks/:id

const db = require("../db");

module.exports = (match) => {
  db.deleteWeek(Number(match[1]));
  return { ok: true };
};
