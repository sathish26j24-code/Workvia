import { Card } from './Card.jsx';

export function StatCard({ label, value, icon: Icon, tone = 'blue' }) {
  return (
    <Card className="stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className={`stat-icon stat-icon-${tone}`}>
            <Icon size={16} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
    </Card>
  );
}
