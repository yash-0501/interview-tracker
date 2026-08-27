// Overview view: the months -> weeks -> tasks accordion, with drag-to-reorder and
// delete at every level.

function renderOverview() {
  const app = document.getElementById("app");
  app.innerHTML = "";
  buildTrackerHeader(app);

  const content = document.createElement("div");
  content.id = "content";
  app.appendChild(content);
  let runningWeekNum = 0;

  data.months.forEach(month => {
    const monthBlock = document.createElement("div");
    monthBlock.className = "month-block";
    monthBlock.dataset.monthId = month.id;

    const labelRow = document.createElement("div");
    labelRow.className = "month-label-row";

    const monthHandle = document.createElement("span");
    monthHandle.className = "drag-handle";
    monthHandle.innerHTML = "&#8942;&#8942;";
    monthHandle.setAttribute("aria-label", "Drag to reorder section");
    labelRow.appendChild(monthHandle);

    const label = document.createElement("div");
    label.className = "month-label";
    label.textContent = month.title;
    labelRow.appendChild(label);

    const monthDelBtn = document.createElement("button");
    monthDelBtn.className = "del-btn";
    monthDelBtn.setAttribute("aria-label", "Delete section");
    monthDelBtn.innerHTML = "&#10005;";
    monthDelBtn.addEventListener("click", () => deleteMonth(month.id));
    labelRow.appendChild(monthDelBtn);

    monthBlock.appendChild(labelRow);

    makeDraggable(
      monthHandle,
      monthBlock,
      "month",
      () => [...content.querySelectorAll(".month-block")].map((el) => Number(el.dataset.monthId)),
      (orderedIds) => reorderMonths(orderedIds)
    );

    month.weeks.forEach(week => {
      runningWeekNum++;
      const done = week.tasks.filter(t => t.done).length;
      const total = week.tasks.length;

      const weekEl = document.createElement("div");
      weekEl.className = "week" + (openWeeks.has(week.id) ? " open" : "");
      weekEl.dataset.weekId = week.id;

      const won = weekIsWon(week);
      const head = document.createElement("div");
      head.className = "week-head";
      head.innerHTML =
        '<span class="drag-handle" aria-label="Drag to reorder week">&#8942;&#8942;</span>' +
        '<span class="week-num">W' + runningWeekNum + '</span>' +
        '<span class="week-title"></span>' +
        (won ? '<span class="week-win-badge">&#9733; Won</span>' : '') +
        '<span class="week-frac">' + done + '/' + total + '</span>' +
        '<button class="del-btn" aria-label="Delete week">&#10005;</button>' +
        '<span class="chevron">&#9656;</span>';
      head.querySelector(".week-title").textContent = week.title;
      const weekHandle = head.querySelector(".drag-handle");
      const weekDelBtn = head.querySelector(".del-btn");
      weekDelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteWeek(week.id);
      });
      head.addEventListener("click", (e) => {
        if (e.target.closest(".drag-handle, .del-btn")) return;
        weekEl.classList.toggle("open");
        if (weekEl.classList.contains("open")) openWeeks.add(week.id);
        else openWeeks.delete(week.id);
      });
      weekEl.appendChild(head);

      makeDraggable(
        weekHandle,
        weekEl,
        "week",
        () => [...monthBlock.querySelectorAll(".week")].map((el) => Number(el.dataset.weekId)),
        (orderedIds) => reorderWeeks(month.id, orderedIds)
      );

      const miniBar = document.createElement("div");
      miniBar.className = "week-mini-bar";
      const miniFill = document.createElement("div");
      miniFill.className = "week-mini-fill";
      miniFill.style.width = (total ? (done / total * 100) : 0) + "%";
      miniBar.appendChild(miniFill);
      weekEl.appendChild(miniBar);

      const tasksEl = document.createElement("div");
      tasksEl.className = "tasks";

      week.tasks.forEach(task => {
        const taskEl = document.createElement("div");
        taskEl.className = "task";
        taskEl.dataset.taskId = task.id;

        const row = document.createElement("div");
        row.className = "task-row";

        const taskHandle = document.createElement("span");
        taskHandle.className = "drag-handle";
        taskHandle.innerHTML = "&#8942;&#8942;";
        taskHandle.setAttribute("aria-label", "Drag to reorder task");
        row.appendChild(taskHandle);
        makeDraggable(
          taskHandle,
          taskEl,
          "task",
          () => [...tasksEl.querySelectorAll(".task")].map((el) => Number(el.dataset.taskId)),
          (orderedIds) => reorderTasks(week.id, orderedIds)
        );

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

        row.appendChild(check);
        row.appendChild(text);
        row.appendChild(delBtn);
        taskEl.appendChild(row);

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
        taskEl.appendChild(remarkWrap);

        tasksEl.appendChild(taskEl);
      });

      enableSortableContainer(tasksEl, ".task", "task");

      // add-task control
      const addTaskWrap = document.createElement("div");
      addTaskWrap.className = "add-row";

      const openTaskForm = () => {
        addTaskWrap.innerHTML = "";
        const form = document.createElement("div");
        form.className = "add-form";
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "New task for this week";
        const confirmBtn = document.createElement("button");
        confirmBtn.textContent = "Add";
        const cancelBtn = document.createElement("button");
        cancelBtn.textContent = "Cancel";
        cancelBtn.className = "cancel";
        form.appendChild(input);
        form.appendChild(confirmBtn);
        form.appendChild(cancelBtn);
        addTaskWrap.appendChild(form);
        input.focus();

        const submit = () => addTask(week.id, input.value);
        confirmBtn.addEventListener("click", submit);
        cancelBtn.addEventListener("click", renderOverview);
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") renderOverview();
        });
      };

      if (autoOpenTaskFormWeekId === week.id) {
        autoOpenTaskFormWeekId = null;
        openTaskForm();
      } else {
        const addTaskBtn = document.createElement("button");
        addTaskBtn.className = "add-task-btn";
        addTaskBtn.textContent = "+ Add task";
        addTaskBtn.addEventListener("click", openTaskForm);
        addTaskWrap.appendChild(addTaskBtn);
      }

      tasksEl.appendChild(addTaskWrap);
      weekEl.appendChild(tasksEl);
      monthBlock.appendChild(weekEl);
    });

    enableSortableContainer(monthBlock, ".week", "week");

    // add-week control
    const addWeekWrap = document.createElement("div");
    addWeekWrap.className = "add-week-wrap";
    const addWeekBtn = document.createElement("button");
    addWeekBtn.className = "add-week-btn";
    addWeekBtn.textContent = "+ Add week to this section";
    addWeekWrap.appendChild(addWeekBtn);

    addWeekBtn.addEventListener("click", () => {
      addWeekWrap.innerHTML = "";
      const form = document.createElement("div");
      form.className = "add-form";
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "New week title, e.g. Week 13: Advanced topics";
      const confirmBtn = document.createElement("button");
      confirmBtn.textContent = "Add";
      const cancelBtn = document.createElement("button");
      cancelBtn.textContent = "Cancel";
      cancelBtn.className = "cancel";
      form.appendChild(input);
      form.appendChild(confirmBtn);
      form.appendChild(cancelBtn);
      addWeekWrap.appendChild(form);
      input.focus();

      const submit = () => addWeek(month.id, input.value);
      confirmBtn.addEventListener("click", submit);
      cancelBtn.addEventListener("click", renderOverview);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submit();
        if (e.key === "Escape") renderOverview();
      });
    });

    monthBlock.appendChild(addWeekWrap);
    content.appendChild(monthBlock);
  });

  enableSortableContainer(content, ".month-block", "month");

  // add-month/section control
  const addMonthWrap = document.createElement("div");
  addMonthWrap.className = "add-month-wrap";
  app.appendChild(addMonthWrap);
  const addMonthBtn = document.createElement("button");
  addMonthBtn.className = "add-month-btn";
  addMonthBtn.textContent = "+ Add new section";
  addMonthWrap.appendChild(addMonthBtn);

  addMonthBtn.addEventListener("click", () => {
    addMonthWrap.innerHTML = "";
    const form = document.createElement("div");
    form.className = "add-form";
    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "New section title, e.g. Month 4 — Behavioral prep";
    const confirmBtn = document.createElement("button");
    confirmBtn.textContent = "Add";
    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Cancel";
    cancelBtn.className = "cancel";
    form.appendChild(input);
    form.appendChild(confirmBtn);
    form.appendChild(cancelBtn);
    addMonthWrap.appendChild(form);
    input.focus();

    const submit = () => addMonth(input.value);
    confirmBtn.addEventListener("click", submit);
    cancelBtn.addEventListener("click", renderOverview);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submit();
      if (e.key === "Escape") renderOverview();
    });
  });

  const footer = document.createElement("p");
  footer.className = "footer-note";
  footer.textContent = "Everything saves automatically and reloads exactly as you left it.";
  app.appendChild(footer);

  renderTrackerStats();
}
