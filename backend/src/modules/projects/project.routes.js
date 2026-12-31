import { Router } from 'express';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createProjectController } from './project.controller.js';
import { createProjectSchema, updateProjectSchema } from './project.schema.js';
import { createProjectService } from './project.service.js';

export function createProjectRouter(db) {
  const router = Router();
  const service = createProjectService(db);
  const controller = createProjectController(service);

  router.use(createAuthenticateMiddleware(db));
  router.get('/', controller.list);
  router.post('/', validate(createProjectSchema), controller.create);
  router.patch('/:id', validate(updateProjectSchema), controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
