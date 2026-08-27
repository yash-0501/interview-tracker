// POST /api/trackers

const db = require("../db");

module.exports = (match, body) => {
  const tracker = db.createTracker((body.name || "").trim(), (body.subtitle || "").trim());
  if (body.templateKey && body.templateKey !== "blank") db.applyTemplate(tracker.id, body.templateKey);
  return tracker;
};
