// PATCH /api/tasks/:id

const db = require("../db");

module.exports = (match, body) => {
  const task = db.updateTask(Number(match[1]), body);
  if (!task) throw { status: 404, message: "Task not found" };
  return task;
};
