import bcrypt from 'bcryptjs';

/**
 * Populates an empty database with a demo user, workspace, projects, and tasks.
 * Idempotent: skips seeding if any user already exists.
 */
export function seedDatabase(db) {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existing.count > 0) return;

  const passwordHash = bcrypt.hashSync('workvia123', 10);

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, role, avatar_color) VALUES (?, ?, ?, ?, ?)'
  );
  const demoUser = insertUser.run('Alex Rivera', 'demo@workvia.app', passwordHash, 'admin', '#6366f1');
  const teammate = insertUser.run('Maya Chen', 'maya@workvia.app', passwordHash, 'member', '#10b981');

  const userId = Number(demoUser.lastInsertRowid);
  const teammateId = Number(teammate.lastInsertRowid);

  const insertWorkspace = db.prepare(
    'INSERT INTO workspaces (name, slug, description, owner_id) VALUES (?, ?, ?, ?)'
  );
  const ws = insertWorkspace.run(
    'Workvia HQ',
    'workvia-hq',
    'Core product engineering, design, and launch operations',
    userId
  );
  const workspaceId = Number(ws.lastInsertRowid);

  const insertProject = db.prepare(
    'INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)'
  );
  const p1 = insertProject.run(workspaceId, 'Platform v1.0', 'Core API, auth, and workspace experience', '#6366f1');
  const p2 = insertProject.run(workspaceId, 'Design System', 'UI tokens, responsive grid, and accessibility', '#0ea5e9');
  const p3 = insertProject.run(workspaceId, 'Customer Onboarding', 'Docs, templates, and guided checklists', '#10b981');

  const p1Id = Number(p1.lastInsertRowid);
  const p2Id = Number(p2.lastInsertRowid);
  const p3Id = Number(p3.lastInsertRowid);

  const insertTask = db.prepare(`
    INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const t1 = insertTask.run(
    p1Id,
    'Design relational SQLite schema',
    'Model users, workspaces, projects, tasks, and comments with foreign key cascades.',
    'done',
    'high',
    '2026-12-28',
    userId,
    userId,
    1
  );
  insertTask.run(
    p1Id,
    'Implement JWT auth & workspace guards',
    'Secure all project and task endpoints with bearer token verification.',
    'in_progress',
    'urgent',
    '2026-12-31',
    userId,
    userId,
    2
  );
  insertTask.run(
    p1Id,
    'Add task comments & activity timeline',
    'Allow team members to discuss tasks inline inside the task detail modal.',
    'todo',
    'medium',
    '2027-01-04',
    teammateId,
    userId,
    3
  );
  insertTask.run(
    p2Id,
    'Build responsive Kanban board layout',
    'Three-column board with priority badges, due dates, and quick status actions.',
    'in_progress',
    'high',
    '2027-01-02',
    teammateId,
    userId,
    1
  );
  insertTask.run(
    p2Id,
    'Audit keyboard navigation & contrast',
    'Ensure WCAG AA contrast across cards, modals, and status pills.',
    'todo',
    'low',
    '2027-01-07',
    userId,
    userId,
    2
  );
  insertTask.run(
    p3Id,
    'Publish interactive quickstart guide',
    'Include one-command local startup and API endpoint examples.',
    'done',
    'medium',
    '2026-12-29',
    teammateId,
    userId,
    1
  );

  const insertComment = db.prepare(
    'INSERT INTO task_comments (task_id, user_id, body) VALUES (?, ?, ?)'
  );
  insertComment.run(
    Number(t1.lastInsertRowid),
    teammateId,
    'Schema looks super clean — foreign key cascades are verified.'
  );

  const insertActivity = db.prepare(`
    INSERT INTO activity_logs (category, actor_name, title, description, status_badge)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertActivity.run(
    'user_action',
    'Alex Rivera',
    'Completed SQLite schema design',
    'Marked "Design relational SQLite schema" as Done in Platform v1.0',
    'Done'
  );
  insertActivity.run(
    'organizer_registration',
    'Maya Chen',
    'New organizer registered',
    'Maya Chen joined Workvia HQ as a project organizer',
    'Registered'
  );
  insertActivity.run(
    'workshop_update',
    'Alex Rivera',
    'Design System workshop updated',
    'Updated agenda and WCAG AA accessibility checklist for Design System',
    'Scheduled'
  );
  insertActivity.run(
    'community_status',
    'Workvia HQ',
    'Community status changed to Active Sprint',
    'All 3 workspace tracks are live for Q1 delivery',
    'Active'
  );
}
