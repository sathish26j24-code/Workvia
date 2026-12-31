import { Router } from 'express';
import { z } from 'zod';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validate } from '../../middleware/validate.js';

const organizerCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(40).optional().default(''),
  category: z.enum(['Engineering', 'Design', 'Community', 'Operations']).optional().default('Engineering'),
  status: z.enum(['Active', 'Pending', 'On Leave']).optional().default('Active'),
  workshops: z.number().int().min(0).max(999).optional().default(0),
  notes: z.string().trim().max(1000).optional().default(''),
});

const organizerUpdateSchema = organizerCreateSchema.partial();

export function createOrganizerRouter(db) {
  const router = Router();
  router.use(createAuthenticateMiddleware(db));

  router.get('/', async (_req, res, next) => {
    try {
      const organizers = await db.all(
        `SELECT id, name, email, phone, category, status, workshops, notes,
                avatar_color AS avatarColor, created_at AS createdAt
         FROM organizers ORDER BY id DESC`
      );
      res.json({ organizers });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', validate(organizerCreateSchema), async (req, res, next) => {
    try {
      const d = req.validated;
      const existing = await db.get('SELECT id FROM organizers WHERE email = ?', [d.email]);
      if (existing) throw new AppError('An organizer with this email already exists', 409);

      const result = await db.run(
        'INSERT INTO organizers (name, email, phone, category, status, workshops, notes, avatar_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [d.name, d.email, d.phone, d.category, d.status, d.workshops, d.notes, '#2563eb']
      );

      await db.run(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
        ['organizer_registration', d.name, 'Organizer added', `${d.name} added to ${d.category}`, d.status]
      );

      const organizer = await db.get(
        'SELECT id, name, email, phone, category, status, workshops, notes, avatar_color AS avatarColor, created_at AS createdAt FROM organizers WHERE id = ?',
        [result.lastInsertRowid]
      );
      res.status(201).json({ organizer });
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:id', validate(organizerUpdateSchema), async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get('SELECT * FROM organizers WHERE id = ?', [id]);
      if (!existing) throw new AppError('Organizer not found', 404);

      const d = req.validated;
      await db.run(
        'UPDATE organizers SET name = ?, email = ?, phone = ?, category = ?, status = ?, workshops = ?, notes = ? WHERE id = ?',
        [
          d.name ?? existing.name,
          d.email ?? existing.email,
          d.phone ?? existing.phone,
          d.category ?? existing.category,
          d.status ?? existing.status,
          d.workshops ?? existing.workshops,
          d.notes ?? existing.notes,
          id,
        ]
      );

      const organizer = await db.get(
        'SELECT id, name, email, phone, category, status, workshops, notes, avatar_color AS avatarColor, created_at AS createdAt FROM organizers WHERE id = ?',
        [id]
      );
      res.json({ organizer });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const result = await db.run('DELETE FROM organizers WHERE id = ?', [Number(req.params.id)]);
      if (result.changes === 0) throw new AppError('Organizer not found', 404);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
