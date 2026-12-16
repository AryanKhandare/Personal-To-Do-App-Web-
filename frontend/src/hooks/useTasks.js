import { useCallback, useEffect, useState } from 'react';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';
import { extractErrorMessage } from '../services/api';

const DEFAULT_STATS = {
  total: 0,
  pending: 0,
  completed: 0,
  overdue: 0,
  upcoming: 0,
};

export function useTasks(filters) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { status, priority, search, sort } = filters;

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTasks({ status, priority, search, sort });
      setTasks(data.tasks || []);
      setStats(data.stats || DEFAULT_STATS);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoading(false);
    }
  }, [status, priority, search, sort]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const addTask = useCallback(
    async (payload) => {
      const data = await createTask(payload);
      await loadTasks();
      return data;
    },
    [loadTasks]
  );

  const editTask = useCallback(
    async (taskId, payload) => {
      const data = await updateTask(taskId, payload);
      await loadTasks();
      return data;
    },
    [loadTasks]
  );

  const toggleTaskStatus = useCallback(
    async (taskId, completed) => {
      const data = await updateTaskStatus(taskId, completed);
      await loadTasks();
      return data;
    },
    [loadTasks]
  );

  const removeTask = useCallback(
    async (taskId) => {
      const data = await deleteTask(taskId);
      await loadTasks();
      return data;
    },
    [loadTasks]
  );

  return {
    tasks,
    stats,
    loading,
    error,
    reload: loadTasks,
    addTask,
    editTask,
    toggleTaskStatus,
    removeTask,
  };
}
