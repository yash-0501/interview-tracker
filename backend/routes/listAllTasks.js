// GET /api/trackers/:id/tasks

const db = require("../db");

module.exports = (match) => db.listTasks(Number(match[1]), { deleted: false });
