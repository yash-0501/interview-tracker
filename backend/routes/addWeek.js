// POST /api/months/:id/weeks

const db = require("../db");

module.exports = (match, body) => db.addWeek(Number(match[1]), (body.title || "").trim());
