import { Calendar, MessageSquare } from 'lucide-react';

const COLUMNS = [
  { key: 'todo', label: 'To Do', dot: '#94a3b8' },
  { key: 'in_progress', label: 'In Progress', dot: '#f59e0b' },
  { key: 'done', label: 'Done', dot: '#10b981' },
];

export function KanbanBoard({ tasks, onSelectTask, onMoveTask }) {
  return (
    <section className="kanban-grid">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div key={col.key} className="kanban-column">
            <div className="kanban-column-header">
              <span className="kanban-column-title">
                <span className="dot" style={{ background: col.dot }} />
                {col.label}
              </span>
              <span className="count-pill">{colTasks.length}</span>
            </div>

            {colTasks.length === 0 ? (
              <div className="empty-state">No tasks in {col.label}</div>
            ) : (
              colTasks.map((task) => (
                <article
                  key={task.id}
                  className="task-card"
                  onClick={() => onSelectTask(task)}
                >
                  <div className="task-card-top">
                    <span className="project-badge">
                      <span className="dot" style={{ background: task.projectColor }} />
                      {task.projectName}
                    </span>
                    <span className={`priority-badge priority-${task.priority}`}>
                      {task.priority}
                    </span>
                  </div>

                  <div className="task-title">{task.title}</div>
                  {task.description && <p className="task-desc">{task.description}</p>}

                  <div className="task-card-footer">
                    <div className="task-meta-group">
                      {task.dueDate && (
                        <span className="task-meta-item">
                          <Calendar size={12} />
                          {task.dueDate}
                        </span>
                      )}
                      <span className="task-meta-item">
                        <MessageSquare size={12} />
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
                </article>
              ))
            )}
          </div>
        );
      })}
    </section>
  );
}
