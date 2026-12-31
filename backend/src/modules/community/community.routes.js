import { Router } from 'express';
import { z } from 'zod';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validate } from '../../middleware/validate.js';
import { parseListQuery } from '../../utils/queryParams.js';

const needCreateSchema = z.object({
  title: z.string().trim().min(2, 'Need title must be at least 2 characters').max(180),
  description: z.string().trim().max(2000).optional().default(''),
  category: z.enum(['Equipment', 'Mentorship', 'Venue', 'Funding', 'Accessibility']).optional().default('Equipment'),
  requester: z.string().trim().min(2, 'Requester name is required').max(120),
  location: z.string().trim().max(180).optional().default('Remote'),
  priority: z.enum(['urgent', 'high', 'medium', 'low']).optional().default('medium'),
  status: z.enum(['Open', 'In Review', 'Fulfilled']).optional().default('Open'),
});

const needUpdateSchema = needCreateSchema.partial();

const SORT_MAP = {
  id: 'id',
  title: 'title',
  priority: 'priority',
  status: 'status',
  date: 'requested_date',
};

export function createCommunityNeedRouter(db) {
  const router = Router();
  router.use(createAuthenticateMiddleware(db));

  router.get('/', async (req, res, next) => {
    try {
      const { search, sortColumn, sortDirection, page, limit, offset } = parseListQuery(req.query, {
        sortMap: SORT_MAP,
        defaultSort: 'id',
      });

      const clauses = [];
      const params = [];

      if (search) {
        clauses.push(
          '(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(requester) LIKE ? OR LOWER(location) LIKE ?)'
        );
        const pat = `%${search}%`;
        params.push(pat, pat, pat, pat);
      }
      if (req.query.status) {
        clauses.push('status = ?');
        params.push(String(req.query.status));
      }
      if (req.query.priority) {
        clauses.push('priority = ?');
        params.push(String(req.query.priority));
      }
      if (req.query.category) {
        clauses.push('category = ?');
        params.push(String(req.query.category));
      }

      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const countRow = await db.get(`SELECT COUNT(*) AS total FROM community_needs ${where}`, params);
      const total = Number(countRow.total);

      const needs = await db.all(
        `SELECT id, title, description, category, requester, location, priority, status,
                requested_date AS date, created_at AS createdAt
         FROM community_needs ${where}
         ORDER BY ${sortColumn} ${sortDirection}
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      res.json({
        needs,
        pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate(needCreateSchema), async (req, res, next) => {
    try {
      const d = req.validated;
      const requestedDate = new Date().toISOString().slice(0, 10);
      const result = await db.run(
        'INSERT INTO community_needs (title, description, category, requester, location, priority, status, requested_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [d.title, d.description, d.category, d.requester, d.location, d.priority, d.status, requestedDate]
      );

      await db.run(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
        ['community_status', d.requester, `Community need logged: ${d.title}`, `${d.category} · ${d.location}`, d.status]
      );

      const need = await db.get(
        'SELECT id, title, description, category, requester, location, priority, status, requested_date AS date, created_at AS createdAt FROM community_needs WHERE id = ?',
        [result.lastInsertRowid]
      );
      res.status(201).json({ need });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', validate(needUpdateSchema), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get('SELECT * FROM community_needs WHERE id = ?', [id]);
      if (!existing) throw new AppError('Community need not found', 404);

      const d = req.validated;
      await db.run(
        'UPDATE community_needs SET title = ?, description = ?, category = ?, requester = ?, location = ?, priority = ?, status = ? WHERE id = ?',
        [
          d.title ?? existing.title,
          d.description ?? existing.description,
          d.category ?? existing.category,
          d.requester ?? existing.requester,
          d.location ?? existing.location,
          d.priority ?? existing.priority,
          d.status ?? existing.status,
          id,
        ]
      );

      if (d.status && d.status !== existing.status) {
        await db.run(
          'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
          ['community_status', d.requester ?? existing.requester, `Need "${d.title ?? existing.title}" updated`, `Status changed to ${d.status}`, d.status]
        );
      }

      const need = await db.get(
        'SELECT id, title, description, category, requester, location, priority, status, requested_date AS date, created_at AS createdAt FROM community_needs WHERE id = ?',
        [id]
      );
      res.json({ need });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await db.run('DELETE FROM community_needs WHERE id = ?', [Number(req.params.id)]);
      if (result.changes === 0) throw new AppError('Community need not found', 404);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
