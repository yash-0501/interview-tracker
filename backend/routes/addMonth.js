// POST /api/trackers/:id/months

const db = require("../db");

module.exports = (match, body) => db.addMonth(Number(match[1]), (body.title || "").trim());
