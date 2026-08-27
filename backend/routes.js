// The REST API's route table: each entry maps a method + URL pattern to a
// handler in ./routes/*.js. server.js matches an incoming request against this
// list and calls the handler with (regexMatch, parsedJsonBody).

const listTrackers = require("./routes/listTrackers");
const listTemplates = require("./routes/listTemplates");
const createTracker = require("./routes/createTracker");
const getTracker = require("./routes/getTracker");
const deleteTracker = require("./routes/deleteTracker");
const addMonth = require("./routes/addMonth");
const reorderMonths = require("./routes/reorderMonths");
const deleteMonth = require("./routes/deleteMonth");
const addWeek = require("./routes/addWeek");
const reorderWeeks = require("./routes/reorderWeeks");
const deleteWeek = require("./routes/deleteWeek");
const addTask = require("./routes/addTask");
const reorderTasks = require("./routes/reorderTasks");
const updateTask = require("./routes/updateTask");
const deleteTask = require("./routes/deleteTask");
const restoreTask = require("./routes/restoreTask");
const listAllTasks = require("./routes/listAllTasks");
const listDeletedTasks = require("./routes/listDeletedTasks");

module.exports = [
  { method: "GET", pattern: /^\/api\/trackers$/, handler: listTrackers },
  { method: "GET", pattern: /^\/api\/templates$/, handler: listTemplates },
  { method: "POST", pattern: /^\/api\/trackers$/, handler: createTracker },
  { method: "GET", pattern: /^\/api\/trackers\/(\d+)$/, handler: getTracker },
  { method: "DELETE", pattern: /^\/api\/trackers\/(\d+)$/, handler: deleteTracker },

  { method: "POST", pattern: /^\/api\/trackers\/(\d+)\/months$/, handler: addMonth },
  { method: "PATCH", pattern: /^\/api\/trackers\/(\d+)\/months\/reorder$/, handler: reorderMonths },
  { method: "DELETE", pattern: /^\/api\/months\/(\d+)$/, handler: deleteMonth },

  { method: "POST", pattern: /^\/api\/months\/(\d+)\/weeks$/, handler: addWeek },
  { method: "PATCH", pattern: /^\/api\/months\/(\d+)\/weeks\/reorder$/, handler: reorderWeeks },
  { method: "DELETE", pattern: /^\/api\/weeks\/(\d+)$/, handler: deleteWeek },

  { method: "POST", pattern: /^\/api\/weeks\/(\d+)\/tasks$/, handler: addTask },
  { method: "PATCH", pattern: /^\/api\/weeks\/(\d+)\/tasks\/reorder$/, handler: reorderTasks },

  { method: "PATCH", pattern: /^\/api\/tasks\/(\d+)$/, handler: updateTask },
  { method: "DELETE", pattern: /^\/api\/tasks\/(\d+)$/, handler: deleteTask },
  { method: "POST", pattern: /^\/api\/tasks\/(\d+)\/restore$/, handler: restoreTask },

  { method: "GET", pattern: /^\/api\/trackers\/(\d+)\/tasks$/, handler: listAllTasks },
  { method: "GET", pattern: /^\/api\/trackers\/(\d+)\/tasks\/deleted$/, handler: listDeletedTasks },
];
