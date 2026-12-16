const mongoose = require('mongoose');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { classifyTask, computeTaskStats, enrichTask } = require('../utils/taskStats');

const PRIORITY_WEIGHT = { high: 3, medium: 2, low: 1 };

async function findOwnedTask(taskId, userId) {
  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    throw new ApiError(400, 'Invalid task ID.');
  }

  const task = await Task.findOne({ _id: taskId, userId });
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }

  return task;
}

function matchesSearch(task, searchTerm) {
  if (!searchTerm) return true;
  const query = searchTerm.toLowerCase();
  const titleMatch = task.title.toLowerCase().includes(query);
  const descMatch = (task.description || '').toLowerCase().includes(query);
  return titleMatch || descMatch;
}

function matchesStatusFilter(task, statusFilter, now) {
  if (!statusFilter || statusFilter === 'all') return true;
  const status = classifyTask(task, now);
  if (statusFilter === 'pending') {
    return !task.completed;
  }
  return status === statusFilter;
}

function sortTasks(tasks, sortKey) {
  const copy = [...tasks];
  switch (sortKey) {
    case 'dueAt_desc':
      return copy.sort((a, b) => new Date(b.dueAt) - new Date(a.dueAt));
    case 'priority_desc':
      return copy.sort(
        (a, b) =>
          PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority] ||
          new Date(a.dueAt) - new Date(b.dueAt)
      );
    case 'created_desc':
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'dueAt_asc':
    default:
      return copy.sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  }
}

const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, dueAt } = req.body;

  // Ownership is strictly assigned from the authenticated JWT user.
  const task = await Task.create({
    title: title.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    priority: priority || 'medium',
    dueAt: new Date(dueAt),
    userId: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully.',
    task: enrichTask(task),
  });
});

const getTasks = asyncHandler(async (req, res) => {
  const { status = 'all', priority = 'all', search = '', sort = 'dueAt_asc' } = req.query;
  const now = new Date();

  const userTasks = await Task.find({ userId: req.user._id }).lean();
  const stats = computeTaskStats(userTasks, now);

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';

  const filtered = userTasks.filter((task) => {
    if (!matchesStatusFilter(task, status, now)) return false;
    if (priority && priority !== 'all' && task.priority !== priority) return false;
    if (!matchesSearch(task, trimmedSearch)) return false;
    return true;
  });

  const ordered = sortTasks(filtered, sort).map((task) => enrichTask(task, now));

  res.status(200).json({
    success: true,
    stats,
    tasks: ordered,
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    task: enrichTask(task),
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const { title, description, priority, dueAt, completed } = req.body;

  if (title !== undefined) task.title = title.trim();
  if (description !== undefined) task.description = description.trim();
  if (priority !== undefined) task.priority = priority;
  if (dueAt !== undefined) task.dueAt = new Date(dueAt);
  if (typeof completed === 'boolean') {
    task.completed = completed;
    task.completedAt = completed ? task.completedAt || new Date() : null;
  }

  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task updated successfully.',
    task: enrichTask(task),
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const { completed } = req.body;

  task.completed = completed;
  task.completedAt = completed ? new Date() : null;
  await task.save();

  res.status(200).json({
    success: true,
    message: completed ? 'Task marked as completed.' : 'Task reopened.',
    task: enrichTask(task),
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, 'Invalid task ID.');
  }

  const deleted = await Task.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Task not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully.',
    id: req.params.id,
  });
});

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
