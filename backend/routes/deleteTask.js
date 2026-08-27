// DELETE /api/tasks/:id — soft delete, see db.deleteTask.

const db = require("../db");

module.exports = (match) => db.deleteTask(Number(match[1]));
