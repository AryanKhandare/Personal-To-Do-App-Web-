import { AlertTriangle, CalendarClock, CheckCircle2 } from 'lucide-react';

const STATUS_META = {
  completed: {
    label: 'Completed',
    className: 'badge-completed',
    icon: CheckCircle2,
  },
  overdue: {
    label: 'Overdue',
    className: 'badge-overdue',
    icon: AlertTriangle,
  },
  upcoming: {
    label: 'Upcoming',
    className: 'badge-upcoming',
    icon: CalendarClock,
  },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.upcoming;
  const Icon = meta.icon;

  return (
    <span className={`badge ${meta.className}`}>
      <Icon size={12} />
      {meta.label}
    </span>
  );
}
