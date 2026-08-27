// DELETE /api/months/:id

const db = require("../db");

module.exports = (match) => {
  db.deleteMonth(Number(match[1]));
  return { ok: true };
};
