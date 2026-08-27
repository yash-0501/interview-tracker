// DELETE /api/trackers/:id

const db = require("../db");

module.exports = (match) => {
  db.deleteTracker(Number(match[1]));
  return { ok: true };
};
