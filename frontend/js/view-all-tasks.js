// All-tasks view: every non-deleted task across the tracker, flattened, each
// labeled with its section/week so you keep that context outside the accordion.

async function renderAllTasks() {
  const app = document.getElementById("app");
  app.innerHTML = "";
  buildTrackerHeader(app);

  const list = document.createElement("div");
  list.className = "flat-task-list";
  app.appendChild(list);

  const tasks = await api.listAllTasks(data.id);

  if (!tasks.length) {
    const empty = document.createElement("p");
    empty.className = "sub";
    empty.textContent = "No tasks yet.";
    list.appendChild(empty);
  }

  tasks.forEach((task) => {
    const row = document.createElement("div");
    row.className = "flat-task";

    const breadcrumb = document.createElement("div");
    breadcrumb.className = "flat-task-breadcrumb";
    breadcrumb.textContent = task.monthTitle + " › " + task.weekTitle;
    row.appendChild(breadcrumb);

    const taskRow = document.createElement("div");
    taskRow.className = "task-row";

    const check = document.createElement("div");
    check.className = "check" + (task.done ? " done" : "");
    check.innerHTML = task.done ? "&#10003;" : "";
    const toggleDone = () => toggleTaskDone(task.id, !task.done);
    check.addEventListener("click", toggleDone);

    const text = document.createElement("div");
    text.className = "task-text" + (task.done ? " done" : "");
    text.textContent = task.text;
    text.addEventListener("click", toggleDone);

    const delBtn = document.createElement("button");
    delBtn.className = "del-btn";
    delBtn.setAttribute("aria-label", "Delete task");
    delBtn.innerHTML = "&#10005;";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    });

    taskRow.appendChild(check);
    taskRow.appendChild(text);
    taskRow.appendChild(delBtn);
    row.appendChild(taskRow);

    const remarkWrap = document.createElement("div");
    remarkWrap.className = "remark-area";
    const textarea = document.createElement("textarea");
    textarea.placeholder = "Add a note — what clicked, what didn't, what to revisit...";
    textarea.value = task.remark || "";
    let saveTimer;
    textarea.addEventListener("input", () => {
      clearTimeout(saveTimer);
      const value = textarea.value;
      saveTimer = setTimeout(() => updateTaskRemark(task.id, value), 500);
    });
    remarkWrap.appendChild(textarea);
    row.appendChild(remarkWrap);

    list.appendChild(row);
  });

  const footer = document.createElement("p");
  footer.className = "footer-note";
  footer.textContent = "Every non-deleted task in this tracker, across all sections and weeks.";
  app.appendChild(footer);

  renderTrackerStats();
}
