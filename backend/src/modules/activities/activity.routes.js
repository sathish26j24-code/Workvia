import { Router } from 'express';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';

export function createActivityRouter(db) {
  const router = Router();
  router.use(createAuthenticateMiddleware(db));

  router.get('/', async (req, res, next) => {
    try {
      const { category } = req.query;
      const base = `
        SELECT id, category, actor_name AS actorName, title, description,
               status_badge AS statusBadge, created_at AS createdAt
        FROM activity_logs
      `;
      const activities = category
        ? await db.all(`${base} WHERE category = ? ORDER BY id DESC LIMIT 20`, [String(category)])
        : await db.all(`${base} ORDER BY id DESC LIMIT 20`);

      res.json({ activities });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
