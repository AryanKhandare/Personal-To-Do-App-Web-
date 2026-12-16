import { Flag } from 'lucide-react';

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export default function PriorityBadge({ priority }) {
  const key = PRIORITY_LABELS[priority] ? priority : 'medium';
  return (
    <span className={`badge badge-priority-${key}`}>
      <Flag size={11} />
      {PRIORITY_LABELS[key]}
    </span>
  );
}
