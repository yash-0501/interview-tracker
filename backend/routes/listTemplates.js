// GET /api/templates

const { TEMPLATES } = require("../templates");

module.exports = () =>
  TEMPLATES.map(({ key, name, description, subtitle }) => ({ key, name, description, subtitle }));
