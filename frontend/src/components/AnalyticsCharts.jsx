import { BarChart3, PieChart } from 'lucide-react';
import { Card } from './ui/index.js';

export function AnalyticsCharts({ tasks, projects }) {
  const total = tasks.length || 1;
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const completionPct = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0;

  // SVG Donut math (radius = 42, circumference = 2 * pi * 42 ≈ 263.89)
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const doneDash = (done / total) * circumference;
  const progressDash = (inProgress / total) * circumference;

  const priorities = [
    { key: 'urgent', label: 'Urgent', color: 'var(--danger)' },
    { key: 'high', label: 'High', color: 'var(--warning)' },
    { key: 'medium', label: 'Medium', color: 'var(--brand)' },
    { key: 'low', label: 'Low', color: 'var(--text-muted)' },
  ].map((p) => ({
    ...p,
    count: tasks.filter((t) => t.priority === p.key).length,
  }));

  const maxPriorityCount = Math.max(1, ...priorities.map((p) => p.count));

  return (
    <div className="analytics-grid">
      {/* Status Breakdown + Donut */}
      <Card className="chart-card">
        <div className="chart-header">
          <div>
            <h3>Task Completion</h3>
            <p>Distribution across workflow stages</p>
          </div>
          <span className="stat-icon stat-icon-blue">
            <PieChart size={16} />
          </span>
        </div>

        <div className="donut-layout">
          <div className="donut-wrap" aria-label={`${completionPct}% tasks completed`}>
            <svg width="112" height="112" viewBox="0 0 112 112">
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="var(--bg-muted)"
                strokeWidth="12"
              />
              {inProgress > 0 && (
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="var(--warning)"
                  strokeWidth="12"
                  strokeDasharray={`${progressDash} ${circumference}`}
                  strokeDashoffset={-doneDash}
                  transform="rotate(-90 56 56)"
                  strokeLinecap="round"
                />
              )}
              {done > 0 && (
                <circle
                  cx="56"
                  cy="56"
                  r={radius}
                  fill="none"
                  stroke="var(--success)"
                  strokeWidth="12"
                  strokeDasharray={`${doneDash} ${circumference}`}
                  transform="rotate(-90 56 56)"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <div className="donut-center">
              <strong>{completionPct}%</strong>
              <span>Done</span>
            </div>
          </div>

          <div className="legend-list">
            <div className="legend-item">
              <span className="legend-left">
                <span className="dot" style={{ background: 'var(--success)' }} />
                Completed
              </span>
              <strong>{done}</strong>
            </div>
            <div className="legend-item">
              <span className="legend-left">
                <span className="dot" style={{ background: 'var(--warning)' }} />
                In Progress
              </span>
              <strong>{inProgress}</strong>
            </div>
            <div className="legend-item">
              <span className="legend-left">
                <span className="dot" style={{ background: 'var(--border-strong)' }} />
                To Do
              </span>
              <strong>{todo}</strong>
            </div>
            <div className="legend-item" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
              <span className="legend-left">Active Projects</span>
              <strong>{projects.length}</strong>
            </div>
          </div>
        </div>
      </Card>

      {/* Priority Bar Chart */}
      <Card className="chart-card">
        <div className="chart-header">
          <div>
            <h3>Tasks by Priority</h3>
            <p>Workload intensity across priorities</p>
          </div>
          <span className="stat-icon stat-icon-blue">
            <BarChart3 size={16} />
          </span>
        </div>

        <div className="bar-chart">
          {priorities.map((p) => {
            const heightPct = Math.round((p.count / maxPriorityCount) * 100);
            return (
              <div key={p.key} className="bar-col">
                <span className="bar-count">{p.count}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${p.count === 0 ? 4 : Math.max(12, heightPct)}%`,
                      background: p.color,
                    }}
                  />
                </div>
                <span className="bar-label">{p.label}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
