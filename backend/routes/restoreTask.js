// POST /api/tasks/:id/restore

const db = require("../db");

module.exports = (match) => db.restoreTask(Number(match[1]));
