import { Router } from 'express';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createTaskController } from './task.controller.js';
import { createCommentSchema, createTaskSchema, updateTaskSchema } from './task.schema.js';
import { createTaskService } from './task.service.js';

export function createTaskRouter(db) {
  const router = Router();
  const service = createTaskService(db);
  const controller = createTaskController(service);

  router.use(createAuthenticateMiddleware(db));
  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', validate(createTaskSchema), controller.create);
  router.patch('/:id', validate(updateTaskSchema), controller.update);
  router.delete('/:id', controller.remove);
  router.post('/:id/comments', validate(createCommentSchema), controller.addComment);

  return router;
}
