import { Activity, CheckCircle2, CircleDashed, Clock } from 'lucide-react';
import { Badge, Card } from './ui/index.js';

const STATUS_META = {
  todo: { label: 'To Do', icon: CircleDashed, color: 'var(--text-muted)', tone: 'neutral' },
  in_progress: { label: 'In Progress', icon: Clock, color: 'var(--warning)', tone: 'warning' },
  done: { label: 'Done', icon: CheckCircle2, color: 'var(--success)', tone: 'success' },
};

export function RecentActivity({ tasks, onSelectTask }) {
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 5);

  return (
    <Card className="activity-card">
      <div className="chart-header">
        <div>
          <h3>Recent Activity</h3>
          <p>Latest task updates in your workspace</p>
        </div>
        <span className="stat-icon stat-icon-blue">
          <Activity size={16} />
        </span>
      </div>

      {recentTasks.length === 0 ? (
        <div className="empty-state">No recent task activity yet.</div>
      ) : (
        <div className="activity-list">
          {recentTasks.map((task) => {
            const meta = STATUS_META[task.status] || STATUS_META.todo;
            const StatusIcon = meta.icon;
            return (
              <button
                key={task.id}
                type="button"
                className="activity-item"
                onClick={() => onSelectTask(task)}
              >
                <span className="activity-icon">
                  <StatusIcon size={16} color={meta.color} />
                </span>
                <span className="activity-body">
                  <span className="activity-title">{task.title}</span>
                  <span className="activity-meta">
                    <span className="dot" style={{ background: task.projectColor }} />
                    {task.projectName}
                    {task.assigneeName ? ` · ${task.assigneeName}` : ''}
                  </span>
                </span>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </button>
            );
          })}
        </div>
      )}
    </Card>
  );
}
