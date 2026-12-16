export default function StatCard({ label, value, caption, icon: Icon, variant, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`stat-card${active ? ' active' : ''}`}
      aria-pressed={active}
    >
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${variant}`}>
          <Icon size={17} />
        </span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-caption">{caption}</div>
    </button>
  );
}
