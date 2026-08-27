// Landing view: list trackers as cards, create a new one (optionally from a
// template), delete one.

let templates = null;

async function renderLanding() {
  const app = document.getElementById("app");
  app.innerHTML = "";
  document.title = "Trackers";

  const header = document.createElement("header");
  header.innerHTML =
    '<p class="eyebrow">All trackers</p>' +
    "<h1>Trackers</h1>" +
    '<p class="sub">Pick a tracker to open, or start a new one.</p>';
  app.appendChild(header);

  const listEl = document.createElement("div");
  listEl.id = "tracker-list";
  app.appendChild(listEl);

  const addWrap = document.createElement("div");
  addWrap.className = "add-month-wrap";
  addWrap.id = "add-tracker-wrap";
  app.appendChild(addWrap);

  if (!templates) templates = await api.listTemplates();

  await renderTrackerList();
  renderAddTrackerForm();
}

async function renderTrackerList() {
  const listEl = document.getElementById("tracker-list");
  listEl.innerHTML = "";

  const trackers = await api.listTrackers();

  if (!trackers.length) {
    const empty = document.createElement("p");
    empty.className = "sub";
    empty.textContent = "No trackers yet — create your first one below.";
    listEl.appendChild(empty);
  }

  trackers.forEach((tr) => {
    const pct = tr.total ? Math.round((tr.done / tr.total) * 100) : 0;

    const card = document.createElement("a");
    card.className = "tracker-card";
    card.href = "#/t/" + tr.id;

    const top = document.createElement("div");
    top.className = "tracker-card-top";
    const title = document.createElement("div");
    title.className = "tracker-card-title";
    title.textContent = tr.name;
    const delBtn = document.createElement("button");
    delBtn.className = "del-btn";
    delBtn.setAttribute("aria-label", "Delete tracker");
    delBtn.innerHTML = "&#10005;";
    delBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (confirm(`Delete "${tr.name}" and all its tasks? This can't be undone.`)) {
        api.deleteTracker(tr.id).then(renderTrackerList);
      }
    });
    top.appendChild(title);
    top.appendChild(delBtn);
    card.appendChild(top);

    if (tr.subtitle) {
      const sub = document.createElement("p");
      sub.className = "sub";
      sub.textContent = tr.subtitle;
      card.appendChild(sub);
    }

    const bar = document.createElement("div");
    bar.className = "progress-bar";
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = pct + "%";
    bar.appendChild(fill);
    card.appendChild(bar);

    const frac = document.createElement("p");
    frac.className = "week-frac";
    frac.textContent = `${tr.done}/${tr.total} tasks · ${tr.weeksWon}/${tr.weeksTotal} weeks won · ${pct}%`;
    card.appendChild(frac);

    listEl.appendChild(card);
  });
}

function renderAddTrackerForm() {
  const wrap = document.getElementById("add-tracker-wrap");
  wrap.innerHTML = "";
  const btn = document.createElement("button");
  btn.className = "add-month-btn";
  btn.textContent = "+ New tracker";
  wrap.appendChild(btn);

  btn.addEventListener("click", () => {
    wrap.innerHTML = "";
    const form = document.createElement("div");
    form.className = "add-form add-form-stacked";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Tracker name, e.g. Reading list, Backend role prep";

    const templateSelect = document.createElement("select");
    templateSelect.className = "template-select";
    templates.forEach((t) => {
      const option = document.createElement("option");
      option.value = t.key;
      option.textContent = t.name;
      templateSelect.appendChild(option);
    });

    const templateDesc = document.createElement("p");
    templateDesc.className = "sub template-desc";

    const subtitleInput = document.createElement("input");
    subtitleInput.type = "text";
    subtitleInput.placeholder = "Subtitle (optional)";

    const applyTemplateChoice = () => {
      const t = templates.find((x) => x.key === templateSelect.value);
      templateDesc.textContent = t ? t.description : "";
      subtitleInput.value = t ? t.subtitle : "";
    };
    templateSelect.addEventListener("change", applyTemplateChoice);
    applyTemplateChoice();

    const buttonRow = document.createElement("div");
    buttonRow.className = "add-form";
    const confirmBtn = document.createElement("button");
    confirmBtn.textContent = "Create";
    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.className = "cancel";
    buttonRow.appendChild(confirmBtn);
    buttonRow.appendChild(cancelBtn);

    form.appendChild(nameInput);
    form.appendChild(templateSelect);
    form.appendChild(templateDesc);
    form.appendChild(subtitleInput);
    form.appendChild(buttonRow);
    wrap.appendChild(form);
    nameInput.focus();

    const submit = async () => {
      if (!nameInput.value.trim()) return;
      const tracker = await api.createTracker(nameInput.value, subtitleInput.value, templateSelect.value);
      navigate("#/t/" + tracker.id);
    };
    confirmBtn.addEventListener("click", submit);
    cancelBtn.addEventListener("click", renderAddTrackerForm);
    subtitleInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submit();
      if (e.key === "Escape") renderAddTrackerForm();
    });
  });
}
