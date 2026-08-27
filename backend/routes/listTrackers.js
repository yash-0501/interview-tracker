// GET /api/trackers

const db = require("../db");

module.exports = () => db.listTrackers();
