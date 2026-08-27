// Stats bar + progress bar, shared across the overview/all-tasks/deleted-tasks views.

function buildTrackerHeader(container) {
  const stats = document.createElement("div");
  stats.className = "stats";
  stats.innerHTML =
    '<div class="stat"><div class="num" id="stat-done">0/0</div><div class="label">Tasks done</div></div>' +
    '<div class="stat"><div class="num" id="stat-wins">0/0</div><div class="label">Weeks won</div></div>' +
    '<div class="stat"><div class="num" id="stat-pct">0%</div><div class="label">Overall progress</div></div>';
  container.appendChild(stats);

  const bar = document.createElement("div");
  bar.className = "progress-bar";
  bar.innerHTML = '<div class="progress-fill" id="overall-fill" style="width:0%"></div>';
  container.appendChild(bar);
}

function renderTrackerStats() {
  const c = flatCounts();
  document.getElementById("stat-done").textContent = c.done + "/" + c.total;
  document.getElementById("stat-wins").textContent = c.weeksWon + "/" + c.weeksTotal;
  const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
  document.getElementById("stat-pct").textContent = pct + "%";
  document.getElementById("overall-fill").style.width = pct + "%";
}
