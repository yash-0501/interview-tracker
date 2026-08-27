// Minimal vanilla drag-to-reorder: a small handle starts the drag, the DOM node is
// physically moved as you hover (via insertBefore) so native drag-and-drop stays
// stable, and the new order is only persisted once, on dragend.

let dragEl = null;
let dragKind = null;

// handleEl: the small grip icon the user grabs. itemEl: the row/card that moves.
// kind: a string identifying which list this belongs to ("month"/"week"/"task"),
// so a drag in one list can't be picked up by a differently-scoped container.
function makeDraggable(handleEl, itemEl, kind, getOrderedIds, onReorder) {
  handleEl.draggable = true;

  handleEl.addEventListener("dragstart", (e) => {
    dragEl = itemEl;
    dragKind = kind;
    itemEl.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", "");
  });

  handleEl.addEventListener("dragend", () => {
    const wasDragging = dragEl === itemEl;
    itemEl.classList.remove("dragging");
    dragEl = null;
    dragKind = null;
    if (wasDragging) onReorder(getOrderedIds());
  });
}

// containerEl: the parent holding all items of this kind (they don't have to be
// direct children, just matched by itemSelector within containerEl).
function enableSortableContainer(containerEl, itemSelector, kind) {
  containerEl.addEventListener("dragover", (e) => {
    if (dragKind !== kind || !dragEl) return;
    e.preventDefault();
    e.stopPropagation();
    const after = getDragAfterElement(containerEl, itemSelector, e.clientY);
    if (after == null) containerEl.appendChild(dragEl);
    else containerEl.insertBefore(dragEl, after);
  });

  containerEl.addEventListener("drop", (e) => {
    if (dragKind !== kind) return;
    e.preventDefault();
    e.stopPropagation();
  });
}

function getDragAfterElement(container, selector, y) {
  const items = [...container.querySelectorAll(selector)].filter((el) => el !== dragEl);
  let closest = { offset: -Infinity, element: null };
  for (const child of items) {
    const box = child.getBoundingClientRect();
    const offset = y - (box.top + box.height / 2);
    if (offset < 0 && offset > closest.offset) closest = { offset, element: child };
  }
  return closest.element;
}
