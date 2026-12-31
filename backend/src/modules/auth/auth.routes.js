import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createAuthController } from './auth.controller.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyResetCodeSchema,
} from './auth.schema.js';
import { createAuthService } from './auth.service.js';

export function createAuthRouter(db) {
  const router = Router();
  const service = createAuthService(db);
  const controller = createAuthController(service);

  router.post('/register', validate(registerSchema), controller.register);
  router.post('/login', validate(loginSchema), controller.login);
  router.post('/forgot-password', validate(forgotPasswordSchema), controller.forgotPassword);
  router.post('/verify-reset-code', validate(verifyResetCodeSchema), controller.verifyResetCode);
  router.post('/reset-password', validate(resetPasswordSchema), controller.resetPassword);
  router.get('/me', authenticate, controller.me);
  router.get('/users', authenticate, controller.users);

  return router;
}
