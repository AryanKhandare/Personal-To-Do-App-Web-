export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="state-card">
      <div className="state-icon">
        <Icon size={22} />
      </div>
      <h3 className="state-title">{title}</h3>
      <p className="state-desc">{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
