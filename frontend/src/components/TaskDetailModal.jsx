import { useEffect } from 'react';
import { CheckCircle2, Edit3, RotateCcw, Trash2, X } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { formatDisplayDateTime } from '../utils/dateUtils';

export default function TaskDetailModal({
  task,
  onClose,
  onEdit,
  onDelete,
  onToggleStatus,
  busy = false,
}) {
  useEffect(() => {
    if (!task) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="task-detail-title" className="modal-title">
            Task Details
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            <h3
              style={{
                margin: 0,
                fontSize: '1.22rem',
                fontWeight: 700,
                textDecoration: task.completed ? 'line-through' : 'none',
                color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                wordBreak: 'break-word',
              }}
            >
              {task.title}
            </h3>
          </div>

          <div>
            <span className="form-label" style={{ display: 'block', marginBottom: 6 }}>
              Description
            </span>
            <p className="detail-description">
              {task.description ? task.description : 'No description provided for this task.'}
            </p>
          </div>

          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <span className="detail-meta-label">Due Date &amp; Time</span>
              <span className="detail-meta-value">{formatDisplayDateTime(task.dueAt)}</span>
            </div>

            <div className="detail-meta-item">
              <span className="detail-meta-label">
                {task.completed ? 'Completed At' : 'Created At'}
              </span>
              <span className="detail-meta-value">
                {formatDisplayDateTime(task.completed ? task.completedAt : task.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--red-text)' }}
            disabled={busy}
            onClick={() => onDelete(task)}
          >
            <Trash2 size={15} />
            Delete
          </button>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={busy}
              onClick={() => onEdit(task)}
            >
              <Edit3 size={15} />
              Edit
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={busy}
              onClick={() => onToggleStatus(task)}
            >
              {task.completed ? <RotateCcw size={15} /> : <CheckCircle2 size={15} />}
              {task.completed ? 'Reopen Task' : 'Mark Completed'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
