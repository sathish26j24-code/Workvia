import { CheckCircle2, CircleDashed, Clock, ListTodo } from 'lucide-react';
import { StatCard } from './ui/index.js';

export function StatsBar({ tasks }) {
  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === 'todo').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const completion = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <section className="stats-grid" aria-label="Task metrics">
      <StatCard label="Total Tasks" value={total} icon={ListTodo} tone="blue" />
      <StatCard label="To Do" value={todo} icon={CircleDashed} tone="neutral" />
      <StatCard label="In Progress" value={inProgress} icon={Clock} tone="warning" />
      <StatCard label="Completion" value={`${completion}%`} icon={CheckCircle2} tone="success" />
    </section>
  );
}
