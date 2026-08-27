// Left navigation shown whenever a tracker is open: back link, tracker name,
// Overview/All tasks/Deleted tasks links, and a quick "+ Add task" form.

function renderSidebar(route) {
  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = "";
  sidebar.hidden = false;

  const back = document.createElement("a");
  back.className = "back-link";
  back.href = "#/";
  back.textContent = "← All trackers";
  sidebar.appendChild(back);

  const name = document.createElement("h1");
  name.className = "sidebar-tracker-name";
  name.textContent = data.name;
  sidebar.appendChild(name);

  if (data.subtitle) {
    const sub = document.createElement("p");
    sub.className = "sub";
    sub.textContent = data.subtitle;
    sidebar.appendChild(sub);
  }

  const nav = document.createElement("nav");
  nav.className = "sidebar-nav";
  [
    { sub: "overview", label: "Overview", href: `#/t/${data.id}` },
    { sub: "all", label: "All tasks", href: `#/t/${data.id}/all` },
    { sub: "deleted", label: "Deleted tasks", href: `#/t/${data.id}/deleted` },
  ].forEach((item) => {
    const a = document.createElement("a");
    a.href = item.href;
    a.textContent = item.label;
    a.className = "sidebar-link" + (route.sub === item.sub ? " active" : "");
    nav.appendChild(a);
  });
  sidebar.appendChild(nav);

  sidebar.appendChild(buildQuickAddTask());
}

function buildQuickAddTask() {
  const wrap = document.createElement("div");
  wrap.className = "sidebar-add-task";

  const btn = document.createElement("button");
  btn.className = "add-task-btn";
  btn.textContent = "+ Add task";
  wrap.appendChild(btn);

  btn.addEventListener("click", () => openQuickAddForm(wrap));
  return wrap;
}

function openQuickAddForm(wrap) {
  const monthsWithWeeks = data.months.filter((m) => m.weeks.length);
  wrap.innerHTML = "";

  if (!monthsWithWeeks.length) {
    const note = document.createElement("p");
    note.className = "sub";
    note.textContent = "Add a section and week first.";
    wrap.appendChild(note);
    return;
  }

  const form = document.createElement("div");
  form.className = "add-form add-form-stacked";

  const monthSelect = document.createElement("select");
  monthSelect.className = "template-select";
  monthsWithWeeks.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = m.title;
    monthSelect.appendChild(opt);
  });

  const weekSelect = document.createElement("select");
  weekSelect.className = "template-select";
  const populateWeeks = () => {
    weekSelect.innerHTML = "";
    const month = monthsWithWeeks.find((m) => m.id === Number(monthSelect.value));
    (month ? month.weeks : []).forEach((w) => {
      const opt = document.createElement("option");
      opt.value = w.id;
      opt.textContent = w.title;
      weekSelect.appendChild(opt);
    });
  };
  monthSelect.addEventListener("change", populateWeeks);
  populateWeeks();

  const textInput = document.createElement("input");
  textInput.type = "text";
  textInput.placeholder = "Task text";

  const buttonRow = document.createElement("div");
  buttonRow.className = "add-form";
  const confirmBtn = document.createElement("button");
  confirmBtn.textContent = "Add";
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.className = "cancel";
  buttonRow.appendChild(confirmBtn);
  buttonRow.appendChild(cancelBtn);

  form.appendChild(monthSelect);
  form.appendChild(weekSelect);
  form.appendChild(textInput);
  form.appendChild(buttonRow);
  wrap.appendChild(form);
  textInput.focus();

  const submit = () => addTask(Number(weekSelect.value), textInput.value);
  confirmBtn.addEventListener("click", submit);
  cancelBtn.addEventListener("click", () => renderSidebar(currentRoute));
  textInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submit();
    if (e.key === "Escape") renderSidebar(currentRoute);
  });
}
