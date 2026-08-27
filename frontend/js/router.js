// Minimal hash-based router. Routes:
//   #/                    -> landing (tracker list)
//   #/t/:id               -> tracker overview (months/weeks/tasks)
//   #/t/:id/all            -> all (non-deleted) tasks, flat
//   #/t/:id/deleted          -> deleted tasks, flat

function parseRoute() {
  const hash = location.hash.replace(/^#\/?/, "");
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === "t" && parts[1]) {
    return { name: "tracker", trackerId: Number(parts[1]), sub: parts[2] || "overview" };
  }
  return { name: "landing" };
}

function navigate(hash) {
  location.hash = hash;
}

function onRouteChange(handler) {
  window.addEventListener("hashchange", handler);
}
