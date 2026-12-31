import { Activity, CalendarClock, Globe, UserCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Badge, Card, EmptyState } from './ui/index.js';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'user_action', label: 'User Actions' },
  { key: 'organizer_registration', label: 'Organizers' },
  { key: 'workshop_update', label: 'Workshops' },
  { key: 'community_status', label: 'Community' },
];

const CATEGORY_META = {
  user_action: { icon: UserCheck, tone: 'blue', iconBg: 'stat-icon-blue' },
  organizer_registration: { icon: UserPlus, tone: 'success', iconBg: 'stat-icon-success' },
  workshop_update: { icon: CalendarClock, tone: 'warning', iconBg: 'stat-icon-warning' },
  community_status: { icon: Globe, tone: 'neutral', iconBg: 'stat-icon-neutral' },
};

export function RecentActivity({ activities = [] }) {
  const [filter, setFilter] = useState('all');

  const filtered =
    filter === 'all' ? activities : activities.filter((a) => a.category === filter);

  return (
    <Card className="activity-card">
      <div className="chart-header">
        <div>
          <h3>Recent Activity</h3>
          <p>User actions, organizer signups, workshops & community updates</p>
        </div>
        <span className="stat-icon stat-icon-blue">
          <Activity size={16} />
        </span>
      </div>

      <div className="activity-tabs" role="tablist" aria-label="Filter recent activity">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            role="tab"
            aria-selected={filter === cat.key}
            className={`activity-tab ${filter === cat.key ? 'active' : ''}`}
            onClick={() => setFilter(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No recent activity"
          description="Activity from tasks, organizers, workshops, and community needs will appear here."
        />
      ) : (
        <div className="activity-list">
          {filtered.slice(0, 6).map((item) => {
            const meta = CATEGORY_META[item.category] || CATEGORY_META.user_action;
            const CatIcon = meta.icon;
            return (
              <div key={item.id} className="activity-item">
                <span className={`stat-icon ${meta.iconBg}`} style={{ flexShrink: 0 }}>
                  <CatIcon size={15} />
                </span>
                <div className="activity-body">
                  <span className="activity-title">{item.title}</span>
                  <span className="activity-desc">{item.description}</span>
                  <span className="activity-meta">
                    {item.actorName} · {item.createdAt}
                  </span>
                </div>
                <Badge tone={meta.tone}>{item.statusBadge}</Badge>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
