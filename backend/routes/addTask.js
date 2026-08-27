// POST /api/weeks/:id/tasks

const db = require("../db");

module.exports = (match, body) => db.addTask(Number(match[1]), (body.text || "").trim());
