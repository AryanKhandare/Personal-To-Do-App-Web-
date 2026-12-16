import { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  combineLocalDateAndTime,
  splitIsoToLocalDateAndTime,
} from '../utils/dateUtils';

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export default function TaskFormModal({
  open,
  initialTask = null,
  submitting = false,
  onSubmit,
  onClose,
}) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;

    if (initialTask) {
      const split = splitIsoToLocalDateAndTime(initialTask.dueAt);
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setPriority(initialTask.priority || 'medium');
      setDueDate(split.date);
      setDueTime(split.time);
    } else {
      const split = splitIsoToLocalDateAndTime(null);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(split.date);
      setDueTime(split.time);
    }
    setErrors({});
  }, [open, initialTask]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, submitting, onClose]);

  if (!open) return null;

  function validate() {
    const nextErrors = {};
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Task title is required.';
    } else if (trimmedTitle.length > 160) {
      nextErrors.title = 'Task title cannot exceed 160 characters.';
    }

    if (description.trim().length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    if (!dueDate) {
      nextErrors.dueDate = 'Due date is required.';
    }

    if (!dueTime) {
      nextErrors.dueTime = 'Due time is required.';
    }

    const dueAtIso = combineLocalDateAndTime(dueDate, dueTime);
    if (dueDate && dueTime && !dueAtIso) {
      nextErrors.dueDate = 'Please provide a valid due date and time.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0 ? dueAtIso : null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const dueAt = validate();
    if (!dueAt) return;

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueAt,
    });
  }

  return (
    <div
      className="modal-overlay"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="task-form-title" className="modal-title">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="task-title-input" className="form-label">
                Title <span style={{ color: 'var(--red-text)' }}>*</span>
              </label>
              <input
                id="task-title-input"
                type="text"
                className={`form-input${errors.title ? ' is-invalid' : ''}`}
                placeholder="e.g., Prepare sprint review presentation"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
                maxLength={160}
                disabled={submitting}
                autoFocus
              />
              {errors.title && <p className="form-error">{errors.title}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="task-desc-input" className="form-label">
                Description
              </label>
              <textarea
                id="task-desc-input"
                className={`form-textarea${errors.description ? ' is-invalid' : ''}`}
                placeholder="Add helpful context, deliverables, or checklist notes..."
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: '' }));
                  }
                }}
                maxLength={2000}
                disabled={submitting}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {errors.description ? (
                  <p className="form-error">{errors.description}</p>
                ) : (
                  <span />
                )}
                <span className="form-hint">{description.length}/2000</span>
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">Priority</span>
              <div className="priority-segment" role="radiogroup" aria-label="Task priority">
                {PRIORITIES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={priority === option.value}
                    disabled={submitting}
                    onClick={() => setPriority(option.value)}
                    className={`priority-option${
                      priority === option.value ? ` selected-${option.value}` : ''
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="date-time-grid">
              <div className="form-group">
                <label htmlFor="task-due-date" className="form-label">
                  Due Date <span style={{ color: 'var(--red-text)' }}>*</span>
                </label>
                <input
                  id="task-due-date"
                  type="date"
                  className={`form-input${errors.dueDate ? ' is-invalid' : ''}`}
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: '' }));
                  }}
                  disabled={submitting}
                />
                {errors.dueDate && <p className="form-error">{errors.dueDate}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="task-due-time" className="form-label">
                  Due Time <span style={{ color: 'var(--red-text)' }}>*</span>
                </label>
                <input
                  id="task-due-time"
                  type="time"
                  className={`form-input${errors.dueTime ? ' is-invalid' : ''}`}
                  value={dueTime}
                  onChange={(e) => {
                    setDueTime(e.target.value);
                    if (errors.dueTime) setErrors((prev) => ({ ...prev, dueTime: '' }));
                  }}
                  disabled={submitting}
                />
                {errors.dueTime && <p className="form-error">{errors.dueTime}</p>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin" />}
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
