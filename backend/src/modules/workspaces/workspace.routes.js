import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createWorkspaceController } from './workspace.controller.js';
import { createWorkspaceSchema } from './workspace.schema.js';
import { createWorkspaceService } from './workspace.service.js';

export function createWorkspaceRouter(db) {
  const router = Router();
  const service = createWorkspaceService(db);
  const controller = createWorkspaceController(service);

  router.use(authenticate);
  router.get('/', controller.list);
  router.post('/', validate(createWorkspaceSchema), controller.create);

  return router;
}
