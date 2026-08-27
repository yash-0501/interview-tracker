// GET /api/trackers/:id/tasks/deleted

const db = require("../db");

module.exports = (match) => db.listTasks(Number(match[1]), { deleted: true });
