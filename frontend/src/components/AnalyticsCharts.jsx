import { BarChart3, PieChart } from 'lucide-react';
import { useState } from 'react';
import { Card } from './ui/index.js';

export function AnalyticsCharts({ tasks, projects }) {
  const [hoveredStage, setHoveredStage] = useState(null);
  const [hoveredPriority, setHoveredPriority] = useState(null);

  const totalCount = tasks.length;
  const total = totalCount || 1;
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const completionPct = totalCount > 0 ? Math.round((done / totalCount) * 100) : 0;

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const doneDash = (done / total) * circumference;
  const progressDash = (inProgress / total) * circumference;
  const todoDash = (todo / total) * circumference;

  const stages = [
    {
      key: 'done',
      label: 'Completed',
      count: done,
      pct: totalCount > 0 ? Math.round((done / totalCount) * 100) : 0,
      color: 'var(--success)',
      dash: doneDash,
      offset: 0,
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      count: inProgress,
      pct: totalCount > 0 ? Math.round((inProgress / totalCount) * 100) : 0,
      color: 'var(--warning)',
      dash: progressDash,
      offset: -doneDash,
    },
    {
      key: 'todo',
      label: 'To Do',
      count: todo,
      pct: totalCount > 0 ? Math.round((todo / totalCount) * 100) : 0,
      color: 'var(--border-strong)',
      dash: todoDash,
      offset: -(doneDash + progressDash),
    },
  ];

  const activeStage = stages.find((s) => s.key === hoveredStage) || null;

  const priorities = [
    { key: 'urgent', label: 'Urgent', color: 'var(--danger)' },
    { key: 'high', label: 'High', color: 'var(--warning)' },
    { key: 'medium', label: 'Medium', color: 'var(--brand)' },
    { key: 'low', label: 'Low', color: 'var(--text-muted)' },
  ].map((p) => {
    const count = tasks.filter((t) => t.priority === p.key).length;
    return {
      ...p,
      count,
      pct: totalCount > 0 ? Math.round((count / totalCount) * 100) : 0,
    };
  });

  const maxPriorityCount = Math.max(2, ...priorities.map((p) => p.count));
  const midTick = Math.ceil(maxPriorityCount / 2);

  return (
    <div className="analytics-grid">
      {/* Interactive Task Completion Donut Chart */}
      <Card className="chart-card">
        <div className="chart-header">
          <div>
            <h3>Task Completion</h3>
            <p>Hover segments or legend for stage details</p>
          </div>
          <span className="stat-icon stat-icon-blue">
            <PieChart size={16} />
          </span>
        </div>

        <div className="donut-layout">
          <div className="donut-wrap" aria-label={`${completionPct}% tasks completed`}>
            {activeStage && (
              <div className="chart-tooltip donut-tooltip" role="tooltip">
                <span className="dot" style={{ background: activeStage.color }} />
                <strong>{activeStage.label}</strong>
                <span>
                  {activeStage.count} ({activeStage.pct}%)
                </span>
              </div>
            )}

            <svg width="118" height="118" viewBox="0 0 118 118">
              <circle
                cx="59"
                cy="59"
                r={radius}
                fill="none"
                stroke="var(--bg-muted)"
                strokeWidth="12"
              />
              {stages.map((s) =>
                s.count > 0 ? (
                  <circle
                    key={s.key}
                    cx="59"
                    cy="59"
                    r={radius}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hoveredStage === s.key ? 15 : 12}
                    strokeDasharray={`${s.dash} ${circumference}`}
                    strokeDashoffset={s.offset}
                    transform="rotate(-90 59 59)"
                    className="donut-segment"
                    tabIndex={0}
                    aria-label={`${s.label}: ${s.count} tasks (${s.pct}%)`}
                    onMouseEnter={() => setHoveredStage(s.key)}
                    onMouseLeave={() => setHoveredStage(null)}
                    onFocus={() => setHoveredStage(s.key)}
                    onBlur={() => setHoveredStage(null)}
                  />
                ) : null
              )}
            </svg>
            <div className="donut-center">
              <strong>{activeStage ? `${activeStage.pct}%` : `${completionPct}%`}</strong>
              <span>{activeStage ? activeStage.label : 'Done'}</span>
            </div>
          </div>

          <div className="legend-list">
            {stages.map((s) => (
              <button
                key={s.key}
                type="button"
                className={`legend-item legend-interactive ${
                  hoveredStage === s.key ? 'active' : ''
                }`}
                onMouseEnter={() => setHoveredStage(s.key)}
                onMouseLeave={() => setHoveredStage(null)}
                onFocus={() => setHoveredStage(s.key)}
                onBlur={() => setHoveredStage(null)}
              >
                <span className="legend-left">
                  <span className="dot" style={{ background: s.color }} />
                  {s.label}
                </span>
                <strong>{s.count}</strong>
              </button>
            ))}
            <div className="legend-item legend-summary">
              <span className="legend-left">Active Projects</span>
              <strong>{projects.length}</strong>
            </div>
          </div>
        </div>
      </Card>

      {/* Interactive Priority Bar Chart with Light Gridlines */}
      <Card className="chart-card">
        <div className="chart-header">
          <div>
            <h3>Tasks by Priority</h3>
            <p>Interactive distribution with task share</p>
          </div>
          <span className="stat-icon stat-icon-blue">
            <BarChart3 size={16} />
          </span>
        </div>

        <div className="bar-chart-shell">
          <div className="bar-y-axis" aria-hidden="true">
            <span>{maxPriorityCount}</span>
            <span>{midTick}</span>
            <span>0</span>
          </div>

          <div className="bar-plot-area">
            <div className="bar-gridlines" aria-hidden="true">
              <span className="bar-gridline" />
              <span className="bar-gridline" />
              <span className="bar-gridline" />
            </div>

            <div className="bar-chart">
              {priorities.map((p) => {
                const heightPct = Math.round((p.count / maxPriorityCount) * 100);
                const isHovered = hoveredPriority === p.key;
                return (
                  <div
                    key={p.key}
                    className="bar-col"
                    tabIndex={0}
                    role="img"
                    aria-label={`${p.label} priority: ${p.count} tasks (${p.pct}%)`}
                    onMouseEnter={() => setHoveredPriority(p.key)}
                    onMouseLeave={() => setHoveredPriority(null)}
                    onFocus={() => setHoveredPriority(p.key)}
                    onBlur={() => setHoveredPriority(null)}
                  >
                    {isHovered && (
                      <div className="chart-tooltip bar-tooltip" role="tooltip">
                        <strong>{p.label}</strong>
                        <span>
                          {p.count} {p.count === 1 ? 'task' : 'tasks'} ({p.pct}%)
                        </span>
                      </div>
                    )}
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${isHovered ? 'active' : ''}`}
                        style={{
                          height: `${p.count === 0 ? 4 : Math.max(10, heightPct)}%`,
                          background: p.color,
                        }}
                      />
                    </div>
                    <span className="bar-label">{p.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
