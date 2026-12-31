import bcrypt from 'bcryptjs';

/**
 * Populates an empty database with demo users, workspace, projects, tasks,
 * organizers, workshops, community needs, and activity logs.
 */
export async function seedDatabase(db) {
  const existing = await db.get('SELECT COUNT(*) AS count FROM users');
  if (Number(existing.count) > 0) return;

  const passwordHash = bcrypt.hashSync('workvia123', 10);

  const demoUser = await db.run(
    'INSERT INTO users (name, email, phone, password_hash, role, avatar_color) VALUES (?, ?, ?, ?, ?, ?)',
    ['Alex Rivera', 'demo@workvia.app', '+1 (555) 201-4400', passwordHash, 'admin', '#2563eb']
  );
  const teammate = await db.run(
    'INSERT INTO users (name, email, phone, password_hash, role, avatar_color) VALUES (?, ?, ?, ?, ?, ?)',
    ['Maya Chen', 'maya@workvia.app', '+1 (555) 390-1122', passwordHash, 'member', '#10b981']
  );

  const userId = demoUser.lastInsertRowid;
  const teammateId = teammate.lastInsertRowid;

  const ws = await db.run(
    'INSERT INTO workspaces (name, slug, description, owner_id) VALUES (?, ?, ?, ?)',
    ['Workvia HQ', 'workvia-hq', 'Core product engineering, design, and launch operations', userId]
  );
  const workspaceId = ws.lastInsertRowid;

  const p1 = await db.run(
    'INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)',
    [workspaceId, 'Platform v1.0', 'Core API, auth, and workspace experience', '#2563eb']
  );
  const p2 = await db.run(
    'INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)',
    [workspaceId, 'Design System', 'UI tokens, responsive grid, and accessibility', '#0ea5e9']
  );
  const p3 = await db.run(
    'INSERT INTO projects (workspace_id, name, description, color) VALUES (?, ?, ?, ?)',
    [workspaceId, 'Customer Onboarding', 'Docs, templates, and guided checklists', '#10b981']
  );

  const p1Id = p1.lastInsertRowid;
  const p2Id = p2.lastInsertRowid;
  const p3Id = p3.lastInsertRowid;

  const t1 = await db.run(
    `INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      p1Id,
      'Design relational database schema',
      'Model users, workspaces, projects, tasks, and comments with foreign key cascades.',
      'done',
      'high',
      '2026-12-28',
      userId,
      userId,
      1,
    ]
  );
  await db.run(
    `INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      p1Id,
      'Implement JWT auth & workspace guards',
      'Secure all project and task endpoints with bearer token verification.',
      'in_progress',
      'urgent',
      '2026-12-31',
      userId,
      userId,
      2,
    ]
  );
  await db.run(
    `INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      p1Id,
      'Add task comments & activity timeline',
      'Allow team members to discuss tasks inline inside the task detail modal.',
      'todo',
      'medium',
      '2027-01-04',
      teammateId,
      userId,
      3,
    ]
  );
  await db.run(
    `INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      p2Id,
      'Build responsive Kanban board layout',
      'Three-column board with priority badges, due dates, and quick status actions.',
      'in_progress',
      'high',
      '2027-01-02',
      teammateId,
      userId,
      1,
    ]
  );
  await db.run(
    `INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      p2Id,
      'Audit keyboard navigation & contrast',
      'Ensure WCAG AA contrast across cards, modals, and status pills.',
      'todo',
      'low',
      '2027-01-07',
      userId,
      userId,
      2,
    ]
  );
  await db.run(
    `INSERT INTO tasks (project_id, title, description, status, priority, due_date, assignee_id, created_by, position)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      p3Id,
      'Publish interactive quickstart guide',
      'Include one-command local startup and API endpoint examples.',
      'done',
      'medium',
      '2026-12-29',
      teammateId,
      userId,
      1,
    ]
  );

  await db.run('INSERT INTO task_comments (task_id, user_id, body) VALUES (?, ?, ?)', [
    t1.lastInsertRowid,
    teammateId,
    'Schema looks super clean — foreign key cascades are verified.',
  ]);

  // Seed Organizers
  const organizers = [
    ['Alex Rivera', 'demo@workvia.app', '+1 (555) 201-4400', 'Engineering', 'Active', 4, 'Lead platform architect', '#2563eb'],
    ['Maya Chen', 'maya@workvia.app', '+1 (555) 390-1122', 'Design', 'Active', 2, 'Design system & accessibility lead', '#0ea5e9'],
    ['Marcus Vance', 'marcus@workvia.app', '+1 (555) 482-7710', 'Community', 'Pending', 1, 'Community townhall coordinator', '#10b981'],
    ['Priya Nair', 'priya@workvia.app', '+1 (555) 619-8843', 'Operations', 'Active', 5, 'Operations & logistics lead', '#f59e0b'],
    ['Liam O’Connor', 'liam@workvia.app', '+1 (555) 745-3309', 'Engineering', 'On Leave', 2, 'Backend reliability mentor', '#8b5cf6'],
    ['Sofia Alvarez', 'sofia@workvia.app', '+1 (555) 812-5590', 'Community', 'Active', 3, 'Campus outreach coordinator', '#ec4899'],
  ];
  for (const row of organizers) {
    await db.run(
      'INSERT INTO organizers (name, email, phone, category, status, workshops, notes, avatar_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      row
    );
  }

  // Seed Workshops
  const workshops = [
    ['Full-Stack API Architecture Sprint', 'Alex Rivera', 'Engineering', 'Lab 1 · Innovation Center', '2027-01-06', 'Scheduled', '#2563eb'],
    ['Accessible Design Systems Lab', 'Maya Chen', 'Design', 'Studio B · Main Campus', '2027-01-08', 'In Progress', '#0ea5e9'],
    ['Community Builder Onboarding', 'Marcus Vance', 'Community', 'Virtual · Zoom Room A', '2026-12-29', 'Completed', '#10b981'],
    ['Q1 Operations & Resource Planning', 'Priya Nair', 'Operations', 'Conference Room 302', '2027-01-14', 'Draft', '#f59e0b'],
  ];
  for (const row of workshops) {
    await db.run(
      'INSERT INTO workshops (name, organizer, category, location, date, status, color) VALUES (?, ?, ?, ?, ?, ?, ?)',
      row
    );
  }

  // Seed Community Needs
  const needs = [
    ['Accessible Microphone & Audio Kit', 'Wireless lapel mics and live-captioning adapter for monthly community townhalls.', 'Equipment', 'Maya Chen', 'Hall B · Main Campus', 'urgent', 'Open', '2026-12-30'],
    ['React & API Security Mentors', 'Two senior engineers needed for 3-hour Saturday office hours with student builders.', 'Mentorship', 'Alex Rivera', 'Virtual + Lab 2', 'high', 'In Review', '2026-12-29'],
    ['Weekend Co-working Space Booking', 'Quiet 40-seat room with high-speed Wi-Fi for January hackathon sprint.', 'Venue', 'Priya Nair', 'Innovation Hub', 'medium', 'Fulfilled', '2026-12-27'],
    ['Screen-Reader Usability Testing Stipends', 'Micro-grants for 5 community testers reviewing the Design System v1.0.', 'Funding', 'Sofia Alvarez', 'Remote', 'high', 'Open', '2026-12-26'],
    ['Wheelchair Ramp Signage & Guides', 'Clear wayfinding boards for main entrance and elevator access.', 'Accessibility', 'Marcus Vance', 'North Wing', 'low', 'Fulfilled', '2026-12-24'],
  ];
  for (const row of needs) {
    await db.run(
      'INSERT INTO community_needs (title, description, category, requester, location, priority, status, requested_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      row
    );
  }

  // Seed Activity Logs
  const activities = [
    ['user_action', 'Alex Rivera', 'Completed database schema design', 'Marked "Design relational database schema" as Done in Platform v1.0', 'Done'],
    ['organizer_registration', 'Maya Chen', 'New organizer registered', 'Maya Chen joined Workvia HQ as a project organizer', 'Registered'],
    ['workshop_update', 'Alex Rivera', 'Design System workshop updated', 'Updated agenda and WCAG AA accessibility checklist for Design System', 'Scheduled'],
    ['community_status', 'Workvia HQ', 'Community status changed to Active Sprint', 'All 3 workspace tracks are live for Q1 delivery', 'Active'],
  ];
  for (const row of activities) {
    await db.run(
      'INSERT INTO activity_logs (category, actor_name, title, description, status_badge) VALUES (?, ?, ?, ?, ?)',
      row
    );
  }
}
