import { Router } from 'express';
import { z } from 'zod';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validate } from '../../middleware/validate.js';

const workshopCreateSchema = z.object({
  name: z.string().trim().min(2).max(180),
  organizer: z.string().trim().min(2).max(120),
  category: z.enum(['Engineering', 'Design', 'Community', 'Operations']).optional().default('Engineering'),
  location: z.string().trim().max(180).optional().default('TBD'),
  date: z.string().trim().max(32).optional().default(''),
  status: z.enum(['Scheduled', 'In Progress', 'Completed', 'Draft']).optional().default('Scheduled'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional().default('#2563eb'),
});

const workshopUpdateSchema = workshopCreateSchema.partial();

export function createWorkshopRouter(db) {
  const router = Router();
  router.use(createAuthenticateMiddleware(db));

  router.get('/', async (_req, res, next) => {
    try {
      const workshops = await db.all(
        'SELECT id, name, organizer, category, location, date, status, color, created_at AS createdAt FROM workshops ORDER BY id DESC'
      );
      res.json({ workshops });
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
