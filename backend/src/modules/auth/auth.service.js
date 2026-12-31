import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';

const AVATAR_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    avatarColor: user.avatar_color,
    createdAt: user.created_at,
  };
}

export function createAuthService(db) {
  return {
    register({ name, email, phone = '', password }) {
      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        throw new AppError('An account with this email already exists', 409);
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
      const result = db
        .prepare('INSERT INTO users (name, email, phone, password_hash, role, avatar_color) VALUES (?, ?, ?, ?, ?, ?)')
        .run(name, email, phone, passwordHash, 'member', avatarColor);

      const userId = Number(result.lastInsertRowid);

      // Provision a personal starter workspace for every new user
      const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'workspace';
      const slug = `${slugBase}-${userId}`;
      const wsResult = db
        .prepare('INSERT INTO workspaces (name, slug, description, owner_id) VALUES (?, ?, ?, ?)')
        .run(`${name.split(' ')[0]}'s Workspace`, slug, 'Personal workspace', userId);

      db.prepare('INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)')
        .run(Number(wsResult.lastInsertRowid), 'Getting Started', 'First project in your Workvia workspace', '#6366f1');

      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      return { token: signToken(user), user: sanitizeUser(user) };
    },

    login({ email, password }) {
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        throw new AppError('Invalid email or password', 401);
      }
      return { token: signToken(user), user: sanitizeUser(user) };
    },

    getProfile(userId) {
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
      if (!user) throw new AppError('User not found', 404);
      return sanitizeUser(user);
    },

    listTeamMembers() {
      return db
        .prepare('SELECT id, name, email, role, avatar_color AS avatarColor FROM users ORDER BY id ASC')
        .all();
    },
  };
}
