import { AppError } from '../../middleware/errorHandler.js';

export function createProjectService(db) {
  return {
    async list(workspaceId) {
      const baseQuery = `
        SELECT p.id, p.workspace_id AS workspaceId, p.name, p.description, p.color, p.status,
               p.created_at AS createdAt,
               COUNT(t.id) AS totalTasks,
               COALESCE(SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END), 0) AS completedTasks
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
      `;

      if (workspaceId) {
        return db.all(
          `${baseQuery} WHERE p.workspace_id = ? GROUP BY p.id, p.workspace_id, p.name, p.description, p.color, p.status, p.created_at ORDER BY p.id ASC`,
          [Number(workspaceId)]
        );
      }

      return db.all(
        `${baseQuery} GROUP BY p.id, p.workspace_id, p.name, p.description, p.color, p.status, p.created_at ORDER BY p.id ASC`
      );
    },

    async create({ workspaceId, name, description, color }) {
      const workspace = await db.get('SELECT id FROM workspaces WHERE id = ?', [workspaceId]);
      if (!workspace) {
        throw new AppError('Workspace not found', 404);
      }

      const result = await db.run(
        'INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)',
        [workspaceId, name, description, color]
      );

      await db.run(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
        ['workshop_update', 'Workspace Organizer', `Project created: ${name}`, description || 'New project workspace added', 'Active']
      );

      return db.get(
        'SELECT id, workspace_id AS workspaceId, name, description, color, status, created_at AS createdAt FROM projects WHERE id = ?',
        [result.lastInsertRowid]
      );
    },

    async update(projectId, updates) {
      const existing = await db.get('SELECT * FROM projects WHERE id = ?', [projectId]);
      if (!existing) throw new AppError('Project not found', 404);

      const next = {
        name: updates.name ?? existing.name,
        description: updates.description ?? existing.description,
        color: updates.color ?? existing.color,
        status: updates.status ?? existing.status,
      };

      await db.run(
        'UPDATE projects SET name = ?, description = ?, color = ?, status = ? WHERE id = ?',
        [next.name, next.description, next.color, next.status, projectId]
      );

      return db.get(
        'SELECT id, workspace_id AS workspaceId, name, description, color, status, created_at AS createdAt FROM projects WHERE id = ?',
        [projectId]
      );
    },

    async remove(projectId) {
      const result = await db.run('DELETE FROM projects WHERE id = ?', [projectId]);
      if (result.changes === 0) throw new AppError('Project not found', 404);
    },
  };
}
