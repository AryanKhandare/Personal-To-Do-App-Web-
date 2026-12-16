export default function TaskListSkeleton({ count = 4 }) {
  return (
    <div className="task-list" aria-busy="true" aria-label="Loading tasks">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <div className="skeleton-line" style={{ width: '48%' }} />
            <div className="skeleton-line" style={{ width: '18%' }} />
          </div>
          <div className="skeleton-line" style={{ width: '82%', height: 11 }} />
          <div className="skeleton-line" style={{ width: '32%', height: 11 }} />
        </div>
      ))}
    </div>
  );
}
