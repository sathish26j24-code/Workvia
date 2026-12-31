import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createActivityRouter } from './modules/activities/activity.routes.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createCommunityNeedRouter } from './modules/community/community.routes.js';
import { createOrganizerRouter } from './modules/organizers/organizer.routes.js';
import { createProjectRouter } from './modules/projects/project.routes.js';
import { createTaskRouter } from './modules/tasks/task.routes.js';
import { createWorkshopRouter } from './modules/workshops/workshop.routes.js';
import { createWorkspaceRouter } from './modules/workspaces/workspace.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(db) {
  const app = express();

  const allowedOrigins = new Set([
    env.corsOrigin,
    'http://localhost',
    'https://localhost',
    'capacitor://localhost',
    'http://localhost:4000',
    'http://localhost:5173',
  ]);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'workvia-api',
      database: db.dialect || 'sqlite',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter(db));
  app.use('/api/workspaces', createWorkspaceRouter(db));
  app.use('/api/projects', createProjectRouter(db));
  app.use('/api/tasks', createTaskRouter(db));
  app.use('/api/activities', createActivityRouter(db));
  app.use('/api/organizers', createOrganizerRouter(db));
  app.use('/api/workshops', createWorkshopRouter(db));
  app.use('/api/community-needs', createCommunityNeedRouter(db));

  // Serve built frontend in production when present
  const frontendDist = path.resolve(__dirname, '../../frontend/dist');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      return res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
