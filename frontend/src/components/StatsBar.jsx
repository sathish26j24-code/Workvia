export function StatsBar({ tasks }) {
  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const completion = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section className="stats-grid" aria-label="Task metrics">
      <div className="stat-card">
        <div className="stat-label">Total Tasks</div>
        <div className="stat-value">{total}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">To Do</div>
        <div className="stat-value">{todo}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">In Progress</div>
        <div className="stat-value">{inProgress}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Completion</div>
        <div className="stat-value">{completion}%</div>
      </div>
    </section>
  );
}
