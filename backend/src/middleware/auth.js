import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function createAuthenticateMiddleware(db) {
  return (req, res, next) => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const token = header.slice(7);
    try {
      const payload = jwt.verify(token, env.jwtSecret);

      if (payload.jti) {
        const session = db
          .prepare('SELECT revoked, expires_at AS expiresAt FROM sessions WHERE token_id = ?')
          .get(payload.jti);

        if (!session || session.revoked === 1 || new Date(session.expiresAt).getTime() < Date.now()) {
          return res.status(401).json({ error: 'Session expired or revoked' });
        }
      }

      req.user = {
        id: payload.sub,
        email: payload.email,
        name: payload.name,
        tokenId: payload.jti || null,
      };
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
  };
}

export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      tokenId: payload.jti || null,
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
