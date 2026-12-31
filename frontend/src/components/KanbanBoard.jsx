import { Calendar, CheckCircle2, CircleDashed, Clock, MessageSquare } from 'lucide-react';
import { Badge, Card } from './ui/index.js';

const COLUMNS = [
  { key: 'todo', label: 'To Do', icon: CircleDashed, iconColor: 'var(--text-muted)' },
  { key: 'in_progress', label: 'In Progress', icon: Clock, iconColor: 'var(--warning)' },
  { key: 'done', label: 'Done', icon: CheckCircle2, iconColor: 'var(--success)' },
];

const PRIORITY_TONE = {
  low: 'neutral',
  medium: 'blue',
  high: 'warning',
  urgent: 'danger',
};

export function KanbanBoard({ tasks, onSelectTask, onMoveTask }) {
  return (
    <section className="kanban-grid">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        const ColIcon = col.icon;
        return (
          <div key={col.key} className="kanban-column">
            <div className="kanban-column-header">
              <span className="kanban-column-title">
                <ColIcon size={15} strokeWidth={2.2} color={col.iconColor} />
                {col.label}
              </span>
              <span className="count-pill">{colTasks.length}</span>
            </div>

            {colTasks.length === 0 ? (
              <div className="empty-state">No tasks in {col.label}</div>
            ) : (
              colTasks.map((task) => (
                <Card
                  key={task.id}
                  interactive
                  role="button"
                  tabIndex={0}
                  aria-label={`Open task ${task.title}`}
                  className="task-card"
                  onClick={() => onSelectTask(task)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTask(task);
                    }
                  }}
                >
                  <div className="task-card-top">
                    <span className="project-badge">
                      <span className="dot" style={{ background: task.projectColor }} />
                      {task.projectName}
                    </span>
                    <Badge tone={PRIORITY_TONE[task.priority] || 'neutral'}>
                      {task.priority}
                    </Badge>
                  </div>

                  <div className="task-title">{task.title}</div>
                  {task.description && <p className="task-desc">{task.description}</p>}

                  <div className="task-card-footer">
                    <div className="task-meta-group">
                      {task.dueDate && (
                        <span className="task-meta-item">
                          <Calendar size={12} strokeWidth={2} />
                          {task.dueDate}
                        </span>
                      )}
                      <span className="task-meta-item">
                        <MessageSquare size={12} strokeWidth={2} />
                        {task.commentCount || 0}
                      </span>
                    </div>

                    <div className="quick-move" onClick={(e) => e.stopPropagation()}>
                      {col.key !== 'todo' && (
                        <button type="button" onClick={() => onMoveTask(task.id, 'todo')}>
                          To Do
                        </button>
                      )}
                      {col.key !== 'in_progress' && (
                        <button type="button" onClick={() => onMoveTask(task.id, 'in_progress')}>
                          Progress
                        </button>
                      )}
                      {col.key !== 'done' && (
                        <button type="button" onClick={() => onMoveTask(task.id, 'done')}>
                          Done
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        );
      })}
    </section>
  );
}
