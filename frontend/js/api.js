// Thin fetch wrappers over the /api REST endpoints in server.js.

async function apiRequest(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok) throw new Error((payload && payload.error) || `Request failed: ${res.status}`);
  return payload;
}

const api = {
  listTrackers: () => apiRequest("GET", "/api/trackers"),
  listTemplates: () => apiRequest("GET", "/api/templates"),
  getTracker: (id) => apiRequest("GET", `/api/trackers/${id}`),
  createTracker: (name, subtitle, templateKey) =>
    apiRequest("POST", "/api/trackers", { name, subtitle, templateKey }),
  deleteTracker: (id) => apiRequest("DELETE", `/api/trackers/${id}`),

  addMonth: (trackerId, title) => apiRequest("POST", `/api/trackers/${trackerId}/months`, { title }),
  deleteMonth: (monthId) => apiRequest("DELETE", `/api/months/${monthId}`),
  reorderMonths: (trackerId, order) => apiRequest("PATCH", `/api/trackers/${trackerId}/months/reorder`, { order }),

  addWeek: (monthId, title) => apiRequest("POST", `/api/months/${monthId}/weeks`, { title }),
  deleteWeek: (weekId) => apiRequest("DELETE", `/api/weeks/${weekId}`),
  reorderWeeks: (monthId, order) => apiRequest("PATCH", `/api/months/${monthId}/weeks/reorder`, { order }),

  addTask: (weekId, text) => apiRequest("POST", `/api/weeks/${weekId}/tasks`, { text }),
  updateTask: (taskId, patch) => apiRequest("PATCH", `/api/tasks/${taskId}`, patch),
  deleteTask: (taskId) => apiRequest("DELETE", `/api/tasks/${taskId}`),
  restoreTask: (taskId) => apiRequest("POST", `/api/tasks/${taskId}/restore`),
  reorderTasks: (weekId, order) => apiRequest("PATCH", `/api/weeks/${weekId}/tasks/reorder`, { order }),

  listAllTasks: (trackerId) => apiRequest("GET", `/api/trackers/${trackerId}/tasks`),
  listDeletedTasks: (trackerId) => apiRequest("GET", `/api/trackers/${trackerId}/tasks/deleted`),
};
