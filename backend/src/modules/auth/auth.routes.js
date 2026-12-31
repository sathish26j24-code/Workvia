import { Router } from 'express';
import { createAuthenticateMiddleware } from '../../middleware/auth.js';
import { createRateLimiter } from '../../middleware/rateLimit.js';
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
  const authenticate = createAuthenticateMiddleware(db);
  const authRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 60 });

  router.post('/register', authRateLimit, validate(registerSchema), controller.register);
  router.post('/login', authRateLimit, validate(loginSchema), controller.login);
  router.post('/logout', authenticate, controller.logout);
  router.post('/forgot-password', authRateLimit, validate(forgotPasswordSchema), controller.forgotPassword);
  router.post('/verify-reset-code', authRateLimit, validate(verifyResetCodeSchema), controller.verifyResetCode);
  router.post('/reset-password', authRateLimit, validate(resetPasswordSchema), controller.resetPassword);
  router.get('/me', authenticate, controller.me);
  router.get('/users', authenticate, controller.users);

  return router;
}
