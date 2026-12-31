import { AppError } from '../../middleware/errorHandler.js';

const TASK_SELECT = `
  SELECT t.id, t.project_id AS projectId, p.name AS projectName, p.color AS projectColor,
         t.title, t.description, t.status, t.priority, t.due_date AS dueDate,
         t.assignee_id AS assigneeId, u.name AS assigneeName, u.avatar_color AS assigneeColor,
         t.created_by AS createdBy, t.position, t.created_at AS createdAt, t.updated_at AS updatedAt,
         (SELECT COUNT(*) FROM task_comments c WHERE c.task_id = t.id) AS commentCount
  FROM tasks t
  JOIN projects p ON p.id = t.project_id
  LEFT JOIN users u ON u.id = t.assignee_id
`;

export function createTaskService(db) {
  return {
    async list({ projectId, status, priority, search }) {
      const clauses = [];
      const params = [];

      if (projectId) {
        clauses.push('t.project_id = ?');
        params.push(Number(projectId));
      }
      if (status) {
        clauses.push('t.status = ?');
        params.push(status);
      }
      if (priority) {
        clauses.push('t.priority = ?');
        params.push(priority);
      }
      if (search) {
        clauses.push('(LOWER(t.title) LIKE ? OR LOWER(t.description) LIKE ?)');
        const pattern = `%${search.toLowerCase()}%`;
        params.push(pattern, pattern);
      }

      const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
      return db.all(`${TASK_SELECT} ${where} ORDER BY t.position ASC, t.id DESC`, params);
    },

    async getById(taskId) {
      const task = await db.get(`${TASK_SELECT} WHERE t.id = ?`, [taskId]);
      if (!task) throw new AppError('Task not found', 404);

      const comments = await db.all(
        `
          SELECT c.id, c.task_id AS taskId, c.user_id AS userId, u.name AS authorName,
                 u.avatar_color AS authorColor, c.body, c.created_at AS createdAt
          FROM task_comments c
          JOIN users u ON u.id = c.user_id
          WHERE c.task_id = ?
          ORDER BY c.id ASC
        `,
        [taskId]
      );

      return { ...task, comments };
    },

    async create(userId, payload) {
      const project = await db.get('SELECT id FROM projects WHERE id = ?', [payload.projectId]);
      if (!project) throw new AppError('Project not found', 404);

      const maxPos = await db.get(
        'SELECT COALESCE(MAX(position), 0) AS maxPos FROM tasks WHERE project_id = ?',
        [payload.projectId]
      );

      const result = await db.run(
        `
          INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          payload.projectId,
          payload.title,
          payload.description,
          payload.status,
          payload.priority,
          payload.dueDate || null,
          payload.assigneeId ?? userId,
          userId,
          Number(maxPos.maxPos) + 1,
        ]
      );

      const created = await db.get(`${TASK_SELECT} WHERE t.id = ?`, [result.lastInsertRowid]);
      await db.run(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
        ['user_action', created.assigneeName || 'Team Member', `Created task "${created.title}"`, `Added to ${created.projectName}`, 'New Task']
      );

      return created;
    },

    async update(taskId, updates) {
      const existing = await db.get('SELECT * FROM tasks WHERE id = ?', [taskId]);
      if (!existing) throw new AppError('Task not found', 404);

      await db.run(
        `
          UPDATE tasks
          SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, assignee_id = ?, position = ?,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `,
        [
          updates.title ?? existing.title,
          updates.description ?? existing.description,
          updates.status ?? existing.status,
          updates.priority ?? existing.priority,
          updates.dueDate !== undefined ? updates.dueDate : existing.due_date,
          updates.assigneeId !== undefined ? updates.assigneeId : existing.assignee_id,
          updates.position ?? existing.position,
          taskId,
        ]
      );

      const updated = await db.get(`${TASK_SELECT} WHERE t.id = ?`, [taskId]);
      if (updates.status && updates.status !== existing.status) {
        await db.run(
          'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
          [
            'user_action',
            updated.assigneeName || 'Team Member',
            `Moved "${updated.title}"`,
            `Status changed to ${updates.status.replace('_', ' ')}`,
            updates.status === 'done' ? 'Done' : updates.status === 'in_progress' ? 'In Progress' : 'To Do',
          ]
        );
      }

      return updated;
    },

    async remove(taskId) {
      const result = await db.run('DELETE FROM tasks WHERE id = ?', [taskId]);
      if (result.changes === 0) throw new AppError('Task not found', 404);
    },

    async addComment(taskId, userId, body) {
      const task = await db.get('SELECT id FROM tasks WHERE id = ?', [taskId]);
      if (!task) throw new AppError('Task not found', 404);

      const result = await db.run(
        'INSERT INTO task_comments (task_id, user_id, body) VALUES (?, ?, ?)',
        [taskId, userId, body]
      );

      return db.get(
        `
          SELECT c.id, c.task_id AS taskId, c.user_id AS userId, u.name AS authorName,
                 u.avatar_color AS authorColor, c.body, c.created_at AS createdAt
          FROM task_comments c
          JOIN users u ON u.id = c.user_id
          WHERE c.id = ?
        `,
        [result.lastInsertRowid]
      );
    },
  };
}
