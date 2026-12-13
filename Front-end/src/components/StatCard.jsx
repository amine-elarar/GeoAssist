import DashboardIcon from './DashboardIcon';

function StatCard({ label, value, hint, icon = 'activity', tone = 'neutral' }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card-top">
        <span className="stat-card-icon">
          <DashboardIcon name={icon} size={18} />
        </span>
        <span className="stat-card-label">{label}</span>
      </div>
      <strong
        className={`stat-card-value${typeof value === 'string' ? ' stat-card-value--text' : ''}`}
      >
        {value}
      </strong>
      {hint && <span className="stat-card-hint">{hint}</span>}
    </article>
  );
}

export default StatCard;
