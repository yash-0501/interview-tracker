// GET /api/trackers/:id

const db = require("../db");

module.exports = (match) => {
  const tracker = db.getTracker(Number(match[1]));
  if (!tracker) throw { status: 404, message: "Tracker not found" };
  return tracker;
};
