// Deleted-tasks view: the trash. Read-only except for Restore — no checkbox or
// note editing here, since these tasks are meant to be brought back or ignored,
// not worked on in place.

async function renderDeletedTasks() {
  const app = document.getElementById("app");
  app.innerHTML = "";
  buildTrackerHeader(app);

  const list = document.createElement("div");
  list.className = "flat-task-list";
  app.appendChild(list);

  const tasks = await api.listDeletedTasks(data.id);

  if (!tasks.length) {
    const empty = document.createElement("p");
    empty.className = "sub";
    empty.textContent = "Nothing deleted.";
    list.appendChild(empty);
  }

  tasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = "flat-task flat-task-deleted";

    const breadcrumb = document.createElement("div");
    breadcrumb.className = "flat-task-breadcrumb";
    breadcrumb.textContent = task.monthTitle + " › " + task.weekTitle;
    row.appendChild(breadcrumb);

    const taskRow = document.createElement("div");
    taskRow.className = "task-row";

    const text = document.createElement("div");
    text.className = "task-text done";
    text.textContent = task.text;
    taskRow.appendChild(text);

    const restoreBtn = document.createElement("button");
    restoreBtn.className = "restore-btn";
    restoreBtn.textContent = "Restore";
    restoreBtn.addEventListener("click", () => restoreTask(task.id));
    taskRow.appendChild(restoreBtn);

    row.appendChild(taskRow);
    list.appendChild(row);
  });

  const footer = document.createElement("p");
  footer.className = "footer-note";
  footer.textContent = "Deleted tasks stay here until restored — nothing is purged automatically.";
  app.appendChild(footer);

  renderTrackerStats();
}
