// Small helpers shared by more than one route handler.

function asIdList(order) {
  if (!Array.isArray(order)) throw { status: 400, message: "order must be an array of ids" };
  return order.map(Number);
}

module.exports = { asIdList };
