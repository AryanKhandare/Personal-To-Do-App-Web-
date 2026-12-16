import api from './api';

export async function fetchTasks(params = {}) {
  const { data } = await api.get('/tasks', { params });
  return data;
}

export async function fetchTaskById(taskId) {
  const { data } = await api.get(`/tasks/${taskId}`);
  return data;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data;
}

export async function updateTask(taskId, payload) {
  const { data } = await api.put(`/tasks/${taskId}`, payload);
  return data;
}

export async function updateTaskStatus(taskId, completed) {
  const { data } = await api.patch(`/tasks/${taskId}/status`, { completed });
  return data;
}

export async function deleteTask(taskId) {
  const { data } = await api.delete(`/tasks/${taskId}`);
  return data;
}
