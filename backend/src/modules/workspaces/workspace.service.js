export function createWorkspaceService(db) {
  return {
    listForUser(userId) {
      return db
        .prepare(`
          SELECT w.id, w.name, w.slug, w.description, w.owner_id AS ownerId, w.created_at AS createdAt,
                 COUNT(DISTINCT p.id) AS projectCount
          FROM workspaces w
          LEFT JOIN projects p ON p.workspace_id = w.id AND p.status = 'active'
          WHERE w.owner_id = ? OR w.id = 1
          GROUP BY w.id
          ORDER BY w.id ASC
        `)
        .all(userId);
    },

    create(userId, { name, description }) {
      const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'workspace';
      const slug = `${baseSlug}-${Date.now().toString(36)}`;
      const result = db
        .prepare('INSERT INTO workspaces (name, slug, description, owner_id) VALUES (?, ?, ?, ?)')
        .run(name, slug, description, userId);

      const id = Number(result.lastInsertRowid);
      return db
        .prepare('SELECT id, name, slug, description, owner_id AS ownerId, created_at AS createdAt FROM workspaces WHERE id = ?')
        .get(id);
    },
  };
}
