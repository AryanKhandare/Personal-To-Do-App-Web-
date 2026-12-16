import { Calendar, Check, Edit3, Eye, RotateCcw, Trash2 } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { formatDisplayDateTime } from '../utils/dateUtils';

export default function TaskRow({
  task,
  busy = false,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  const cardClasses = [
    'task-card',
    task.completed ? 'is-completed' : '',
    task.status === 'overdue' ? 'is-overdue' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={cardClasses}>
      <button
        type="button"
        className={`task-check-btn${task.completed ? ' checked' : ''}`}
        onClick={() => onToggleStatus(task)}
        disabled={busy}
        aria-label={task.completed ? `Reopen "${task.title}"` : `Mark "${task.title}" completed`}
        title={task.completed ? 'Reopen task' : 'Mark as completed'}
      >
        {task.completed && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <div className="task-top-row">
          <h3 className="task-title" onClick={() => onView(task)}>
            {task.title}
          </h3>
          <div className="task-badges">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>

        {task.description && <p className="task-desc-preview">{task.description}</p>}

        <div className="task-meta-row">
          <span className={`task-due${task.status === 'overdue' ? ' is-overdue' : ''}`}>
            <Calendar size={14} />
            <span>{formatDisplayDateTime(task.dueAt)}</span>
          </span>

          <div className="task-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onView(task)}
              disabled={busy}
            >
              <Eye size={14} />
              View
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onEdit(task)}
              disabled={busy}
            >
              <Edit3 size={14} />
              Edit
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onToggleStatus(task)}
              disabled={busy}
            >
              {task.completed ? <RotateCcw size={14} /> : <Check size={14} />}
              {task.completed ? 'Reopen' : 'Complete'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--red-text)' }}
              onClick={() => onDelete(task)}
              disabled={busy}
              aria-label={`Delete ${task.title}`}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
