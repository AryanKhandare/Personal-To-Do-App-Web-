import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Plus,
  Search,
  X,
} from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import TaskDetailModal from '../components/TaskDetailModal';
import TaskFormModal from '../components/TaskFormModal';
import TaskListSkeleton from '../components/TaskListSkeleton';
import TaskRow from '../components/TaskRow';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTasks } from '../hooks/useTasks';
import { extractErrorMessage } from '../services/api';
import { getGreeting } from '../utils/dateUtils';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'completed', label: 'Completed' },
];

const VALID_STATUSES = new Set(STATUS_FILTERS.map((f) => f.value));

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = VALID_STATUSES.has(searchParams.get('status'))
    ? searchParams.get('status')
    : 'all';

  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueAt_asc');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyTaskId, setBusyTaskId] = useState(null);

  const { user } = useAuth();
  const toast = useToast();

  // Keep local filter synced with sidebar navigation (?status=...)
  useEffect(() => {
    const paramStatus = searchParams.get('status') || 'all';
    if (VALID_STATUSES.has(paramStatus) && paramStatus !== statusFilter) {
      setStatusFilter(paramStatus);
    }
  }, [searchParams, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const queryFilters = useMemo(
    () => ({
      status: statusFilter,
      priority: priorityFilter,
      search: debouncedSearch,
      sort: sortBy,
    }),
    [statusFilter, priorityFilter, debouncedSearch, sortBy]
  );

  const {
    tasks,
    stats,
    loading,
    error,
    reload,
    addTask,
    editTask,
    toggleTaskStatus,
    removeTask,
  } = useTasks(queryFilters);

  function selectStatusFilter(nextStatus) {
    setStatusFilter(nextStatus);
    if (nextStatus === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ status: nextStatus });
    }
  }

  function handleStatCardClick(targetStatus) {
    const next = statusFilter === targetStatus ? 'all' : targetStatus;
    selectStatusFilter(next);
  }

  function clearAllFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setPriorityFilter('all');
    setSortBy('dueAt_asc');
    selectStatusFilter('all');
  }

  function openCreateModal() {
    setEditingTask(null);
    setFormModalOpen(true);
  }

  function openEditModal(task) {
    setViewingTask(null);
    setEditingTask(task);
    setFormModalOpen(true);
  }

  async function handleFormSubmit(payload) {
    setSubmitting(true);
    try {
      if (editingTask) {
        await editTask(editingTask.id, payload);
        toast.success('Task updated successfully.');
      } else {
        await addTask(payload);
        toast.success('Task created successfully.');
      }
      setFormModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save task.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(task) {
    setBusyTaskId(task.id);
    try {
      const nextCompleted = !task.completed;
      const result = await toggleTaskStatus(task.id, nextCompleted);
      if (viewingTask && viewingTask.id === task.id) {
        setViewingTask(result.task);
      }
      toast.success(nextCompleted ? 'Task marked as completed.' : 'Task reopened.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update task status.'));
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTask) return;
    setSubmitting(true);
    try {
      await removeTask(deletingTask.id);
      if (viewingTask && viewingTask.id === deletingTask.id) {
        setViewingTask(null);
      }
      setDeletingTask(null);
      toast.success('Task deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setSubmitting(false);
    }
  }

  const hasActiveFilters =
    statusFilter !== 'all' || priorityFilter !== 'all' || Boolean(debouncedSearch);

  const todayFormatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="page-subtitle">
            {todayFormatted} · {stats.total} {stats.total === 1 ? 'task' : 'tasks'} in your
            personal workspace
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          New Task
        </button>
      </div>

      <section className="stats-grid" aria-label="Task overview statistics">
        <StatCard
          label="Pending"
          value={stats.pending}
          caption="All open tasks"
          icon={Clock}
          variant="pending"
          active={statusFilter === 'pending'}
          onClick={() => handleStatCardClick('pending')}
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          caption="Finished tasks"
          icon={CheckCircle2}
          variant="completed"
          active={statusFilter === 'completed'}
          onClick={() => handleStatCardClick('completed')}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          caption="Past due & open"
          icon={AlertTriangle}
          variant="overdue"
          active={statusFilter === 'overdue'}
          onClick={() => handleStatCardClick('overdue')}
        />
        <StatCard
          label="Upcoming"
          value={stats.upcoming}
          caption="Scheduled ahead"
          icon={CalendarClock}
          variant="upcoming"
          active={statusFilter === 'upcoming'}
          onClick={() => handleStatCardClick('upcoming')}
        />
      </section>

      <section className="toolbar-card" aria-label="Search and filter tasks">
        <div className="toolbar-top">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="search"
              className="form-input search-input"
              placeholder="Search tasks by title or description..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search tasks"
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-selects">
            <select
              className="form-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort tasks"
            >
              <option value="dueAt_asc">Due Date (Earliest)</option>
              <option value="dueAt_desc">Due Date (Latest)</option>
              <option value="priority_desc">Priority (High to Low)</option>
              <option value="created_desc">Recently Created</option>
            </select>
          </div>
        </div>

        <div className="filter-pills" role="tablist" aria-label="Filter tasks by status">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              role="tab"
              aria-selected={statusFilter === filter.value}
              className={`filter-pill${statusFilter === filter.value ? ' active' : ''}`}
              onClick={() => selectStatusFilter(filter.value)}
            >
              {filter.label}
            </button>
          ))}

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={clearAllFilters}
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {loading ? (
        <TaskListSkeleton count={4} />
      ) : error ? (
        <EmptyState
          icon={AlertCircle}
          title="Could not load your tasks"
          description={error}
          actionLabel="Try Again"
          onAction={reload}
        />
      ) : tasks.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            icon={Search}
            title="No matching tasks found"
            description="No tasks match your current search query or filter selection."
            actionLabel="Clear Filters"
            onAction={clearAllFilters}
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="Your task list is empty"
            description="Create your first personal task with a priority and due date to start tracking your work."
            actionLabel="Create First Task"
            onAction={openCreateModal}
          />
        )
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              busy={busyTaskId === task.id}
              onView={setViewingTask}
              onEdit={openEditModal}
              onDelete={setDeletingTask}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}

      <TaskFormModal
        open={formModalOpen}
        initialTask={editingTask}
        submitting={submitting}
        onSubmit={handleFormSubmit}
        onClose={() => {
          if (!submitting) {
            setFormModalOpen(false);
            setEditingTask(null);
          }
        }}
      />

      <TaskDetailModal
        task={viewingTask}
        busy={viewingTask ? busyTaskId === viewingTask.id : false}
        onClose={() => setViewingTask(null)}
        onEdit={openEditModal}
        onDelete={setDeletingTask}
        onToggleStatus={handleToggleStatus}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Task"
        message={
          deletingTask
            ? `Are you sure you want to delete "${deletingTask.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!submitting) setDeletingTask(null);
        }}
      />
    </div>
  );
}
