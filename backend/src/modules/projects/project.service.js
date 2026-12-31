import { AppError } from '../../middleware/errorHandler.js';

export function createProjectService(db) {
  return {
    list(workspaceId) {
      const baseQuery = `
        SELECT p.id, p.workspace_id AS workspaceId, p.name, p.description, p.color, p.status,
               p.created_at AS createdAt,
               COUNT(t.id) AS totalTasks,
               SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) AS completedTasks
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
      `;

      if (workspaceId) {
        return db
          .prepare(`${baseQuery} WHERE p.workspace_id = ? GROUP BY p.id ORDER BY p.id ASC`)
          .all(Number(workspaceId));
      }

      return db.prepare(`${baseQuery} GROUP BY p.id ORDER BY p.id ASC`).all();
    },

    create({ workspaceId, name, description, color }) {
      const workspace = db.prepare('SELECT id FROM workspaces WHERE id = ?').get(workspaceId);
      if (!workspace) {
        throw new AppError('Workspace not found', 404);
      }

      const result = db
        .prepare('INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)')
        .run(workspaceId, name, description, color);

      db.prepare(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)'
      ).run('workshop_update', 'Workspace Organizer', `Workshop created: ${name}`, description || 'New project workspace added', 'Active');

      return db
        .prepare(
          'SELECT id, workspace_id AS workspaceId, name, description, color, status, created_at AS createdAt FROM projects WHERE id = ?'
        )
        .get(Number(result.lastInsertRowid));
    },

    update(projectId, updates) {
      const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(projectId);
      if (!existing) throw new AppError('Project not found', 404);

      const next = {
        name: updates.name ?? existing.name,
        description: updates.description ?? existing.description,
        color: updates.color ?? existing.color,
        status: updates.status ?? existing.status,
      };

      db.prepare('UPDATE projects SET name = ?, description = ?, color = ?, status = ? WHERE id = ?').run(
        next.name,
        next.description,
        next.color,
        next.status,
        projectId
      );

      return db
        .prepare(
          'SELECT id, workspace_id AS workspaceId, name, description, color, status, created_at AS createdAt FROM projects WHERE id = ?'
        )
        .get(projectId);
    },

    remove(projectId) {
      const result = db.prepare('DELETE FROM projects WHERE id = ?').run(projectId);
      if (result.changes === 0) throw new AppError('Project not found', 404);
    },
  };
}
