import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';

const AVATAR_COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

async function issueSessionToken(db, user) {
  const tokenId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  await db.run('INSERT INTO sessions (user_id, token_id, expires_at) VALUES (?, ?, ?)', [
    user.id,
    tokenId,
    expiresAt,
  ]);

  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name, jti: tokenId },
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
    async register({ name, email, phone = '', password }) {
      const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
      if (existing) {
        throw new AppError('An account with this email already exists', 409);
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
      const result = await db.run(
        'INSERT INTO users (name, email, phone, password_hash, role, avatar_color) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, phone, passwordHash, 'member', avatarColor]
      );

      const userId = result.lastInsertRowid;

      const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'workspace';
      const slug = `${slugBase}-${userId}`;
      const wsResult = await db.run(
        'INSERT INTO workspaces (name, slug, description, owner_id) VALUES (?, ?, ?, ?)',
        [`${name.split(' ')[0]}'s Workspace`, slug, 'Personal workspace', userId]
      );

      await db.run(
        'INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)',
        [wsResult.lastInsertRowid, 'Getting Started', 'First project in your Workvia workspace', '#2563eb']
      );

      await db.run(
        'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
        ['organizer_registration', name, 'New organizer registered', `${name} joined Workvia (${email})`, 'Registered']
      );

      const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
      return { token: await issueSessionToken(db, user), user: sanitizeUser(user) };
    },

    async login({ email, password }) {
      const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        throw new AppError('Invalid email or password', 401);
      }
      return { token: await issueSessionToken(db, user), user: sanitizeUser(user) };
    },

    async logout(tokenId) {
      if (tokenId) {
        await db.run('UPDATE sessions SET revoked = 1 WHERE token_id = ?', [tokenId]);
      }
    },

    async getProfile(userId) {
      const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
      if (!user) throw new AppError('User not found', 404);
      return sanitizeUser(user);
    },

    async listTeamMembers() {
      return db.all(
        'SELECT id, name, email, phone, role, avatar_color AS avatarColor FROM users ORDER BY id ASC'
      );
    },

    async requestPasswordReset({ email }) {
      const user = await db.get('SELECT id, email FROM users WHERE email = ?', [email]);
      if (!user) {
        throw new AppError('No account found with that email address', 404);
      }

      await db.run('UPDATE password_resets SET used = 1 WHERE user_id = ? AND used = 0', [user.id]);

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
      await db.run('INSERT INTO password_resets (user_id, code, expires_at) VALUES (?, ?, ?)', [
        user.id,
        code,
        expiresAt,
      ]);

      return {
        message: 'Verification code sent to your email address.',
        ...(env.nodeEnv !== 'production' ? { devCode: code } : {}),
      };
    },

    async verifyResetCode({ email, code }) {
      const record = await db.get(
        `
          SELECT pr.id, pr.expires_at AS expiresAt
          FROM password_resets pr
          JOIN users u ON u.id = pr.user_id
          WHERE u.email = ? AND pr.code = ? AND pr.used = 0
          ORDER BY pr.id DESC
          LIMIT 1
        `,
        [email, code]
      );

      if (!record) {
        throw new AppError('Invalid verification code', 400);
      }
      if (new Date(record.expiresAt).getTime() < Date.now()) {
        throw new AppError('Verification code has expired', 400);
      }

      return { valid: true };
    },

    async resetPassword({ email, code, newPassword }) {
      const record = await db.get(
        `
          SELECT pr.id, pr.user_id AS userId, pr.expires_at AS expiresAt
          FROM password_resets pr
          JOIN users u ON u.id = pr.user_id
          WHERE u.email = ? AND pr.code = ? AND pr.used = 0
          ORDER BY pr.id DESC
          LIMIT 1
        `,
        [email, code]
      );

      if (!record) {
        throw new AppError('Invalid verification code', 400);
      }
      if (new Date(record.expiresAt).getTime() < Date.now()) {
        throw new AppError('Verification code has expired', 400);
      }

      const passwordHash = bcrypt.hashSync(newPassword, 10);
      await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, record.userId]);
      await db.run('UPDATE password_resets SET used = 1 WHERE id = ?', [record.id]);

      return { message: 'Password has been reset successfully.' };
    },
  };
}
