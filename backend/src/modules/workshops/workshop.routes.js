import { Router } from 'express';
import { z } from 'zod';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validate } from '../../middleware/validate.js';
import { parseListQuery } from '../../utils/queryParams.js';

const workshopCreateSchema = z.object({
  name: z.string().trim().min(2, 'Workshop name must be at least 2 characters').max(180),
  organizer: z.string().trim().min(2, 'Organizer name is required').max(120),
  category: z.enum(['Engineering', 'Design', 'Community', 'Operations']).optional().default('Engineering'),
  location: z.string().trim().min(2, 'Location is required').max(180),
  date: z.string().trim().min(4, 'Date is required').max(32),
  status: z.enum(['Scheduled', 'In Progress', 'Completed', 'Draft']).optional().default('Scheduled'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().default('#2563eb'),
});

const workshopUpdateSchema = workshopCreateSchema.partial();

const SORT_MAP = {
  id: 'id',
  name: 'name',
  organizer: 'organizer',
  date: 'date',
  status: 'status',
};

export function createWorkshopRouter(db) {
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
        clauses.push('(LOWER(name) LIKE ? OR LOWER(organizer) LIKE ? OR LOWER(location) LIKE ?)');
        const pat = `%${search}%`;
        params.push(pat, pat, pat);
      }
      if (req.query.category) {
        clauses.push('category = ?');
        params.push(String(req.query.category));
      }
      if (req.query.status) {
        clauses.push('status = ?');
        params.push(String(req.query.status));
      }

      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
      const countRow = await db.get(`SELECT COUNT(*) AS total FROM workshops ${where}`, params);
      const total = Number(countRow.total);

      const workshops = await db.all(
        `SELECT id, name, organizer, category, location, date, status, color, created_at AS createdAt
         FROM workshops ${where}
         ORDER BY ${sortColumn} ${sortDirection}
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      res.json({
        workshops,
        pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate(workshopCreateSchema), async (req, res, next) => {
    try {
      const d = req.validated;
      const result = await db.run(
        'INSERT INTO workshops (name, organizer, category, location, date, status, color) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [d.name, d.organizer, d.category, d.location, d.date, d.status, d.color]
      );

      await db.run(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
        ['workshop_update', d.organizer, `Workshop created: ${d.name}`, `${d.location} · ${d.date}`, d.status]
      );

      const workshop = await db.get(
        'SELECT id, name, organizer, category, location, date, status, color, created_at AS createdAt FROM workshops WHERE id = ?',
        [result.lastInsertRowid]
      );
      res.status(201).json({ workshop });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', validate(workshopUpdateSchema), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get('SELECT * FROM workshops WHERE id = ?', [id]);
      if (!existing) throw new AppError('Workshop not found', 404);

      const d = req.validated;
      await db.run(
        'UPDATE workshops SET name = ?, organizer = ?, category = ?, location = ?, date = ?, status = ?, color = ? WHERE id = ?',
        [
          d.name ?? existing.name,
          d.organizer ?? existing.organizer,
          d.category ?? existing.category,
          d.location ?? existing.location,
          d.date ?? existing.date,
          d.status ?? existing.status,
          d.color ?? existing.color,
          id,
        ]
      );

      const workshop = await db.get(
        'SELECT id, name, organizer, category, location, date, status, color, created_at AS createdAt FROM workshops WHERE id = ?',
        [id]
      );
      res.json({ workshop });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await db.run('DELETE FROM workshops WHERE id = ?', [Number(req.params.id)]);
      if (result.changes === 0) throw new AppError('Workshop not found', 404);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
