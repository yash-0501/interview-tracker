// SPA entry point: parses the route, loads the tracker if needed, and dispatches
// to the right view. Called again after every mutation (see actions.js) so the
// visible view always reflects fresh data.

// Tracks which tracker `openWeeks` / the auto-open-first-unfinished-week logic
// last ran for, so switching sub-views doesn't re-run it (and re-open a week the
// user just closed), but switching to a *different* tracker does reset it.
let openWeeksInitializedFor = null;

async function renderRoute() {
  const route = parseRoute();
  currentRoute = route;

  if (route.name === "landing") {
    document.getElementById("sidebar").hidden = true;
    data = null;
    openWeeksInitializedFor = null;
    await renderLanding();
    return;
  }

  try {
    data = await api.getTracker(route.trackerId);
  } catch (e) {
    alert("Couldn't load that tracker: " + e.message);
    navigate("#/");
    return;
  }

  if (openWeeksInitializedFor !== route.trackerId) {
    openWeeks.clear();
    for (const month of data.months) {
      const openIt = month.weeks.find((w) => w.tasks.some((t) => !t.done));
      if (openIt) { openWeeks.add(openIt.id); break; }
    }
    openWeeksInitializedFor = route.trackerId;
  }

  document.title = data.name;
  renderSidebar(route);

  if (route.sub === "all") await renderAllTasks();
  else if (route.sub === "deleted") await renderDeletedTasks();
  else await renderOverview();
}

onRouteChange(renderRoute);
renderRoute();
