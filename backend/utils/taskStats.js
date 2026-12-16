/**
 * Derive task status based on completion flag and due timestamp.
 * Completed tasks are never classified as overdue or upcoming.
 */
function classifyTask(task, now = new Date()) {
  if (task.completed) {
    return 'completed';
  }
  const dueTime = new Date(task.dueAt).getTime();
  return dueTime < now.getTime() ? 'overdue' : 'upcoming';
}

function computeTaskStats(tasks, now = new Date()) {
  const stats = {
    total: tasks.length,
    pending: 0,
    completed: 0,
    overdue: 0,
    upcoming: 0,
  };

  for (const task of tasks) {
    const status = classifyTask(task, now);
    if (status === 'completed') {
      stats.completed += 1;
    } else {
      stats.pending += 1;
      if (status === 'overdue') {
        stats.overdue += 1;
      } else {
        stats.upcoming += 1;
      }
    }
  }

  return stats;
}

function enrichTask(taskDoc, now = new Date()) {
  const plain =
    typeof taskDoc.toObject === 'function' ? taskDoc.toObject() : { ...taskDoc };
  const status = classifyTask(plain, now);

  return {
    id: plain._id.toString(),
    title: plain.title,
    description: plain.description || '',
    priority: plain.priority,
    dueAt: plain.dueAt,
    completed: Boolean(plain.completed),
    completedAt: plain.completedAt || null,
    status,
    isOverdue: status === 'overdue',
    isUpcoming: status === 'upcoming',
    createdAt: plain.createdAt,
    updatedAt: plain.updatedAt,
  };
}

module.exports = {
  classifyTask,
  computeTaskStats,
  enrichTask,
};
