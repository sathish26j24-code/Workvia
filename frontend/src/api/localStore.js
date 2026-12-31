const DB_KEY = 'workvia_local_db_v1';

const INITIAL_DB = {
  users: [
    {
      id: 1,
      name: 'Alex Rivera',
      email: 'demo@workvia.app',
      phone: '+1 (555) 201-4400',
      password: 'workvia123',
      role: 'admin',
      avatarColor: '#2563eb',
    },
    {
      id: 2,
      name: 'Maya Chen',
      email: 'maya@workvia.app',
      phone: '+1 (555) 390-1122',
      password: 'workvia123',
      role: 'member',
      avatarColor: '#10b981',
    },
  ],
  workspaces: [
    {
      id: 1,
      name: 'Workvia HQ',
      slug: 'workvia-hq',
      description: 'Core product engineering, design, and launch operations',
      ownerId: 1,
      projectCount: 3,
    },
  ],
  projects: [
    { id: 1, workspaceId: 1, name: 'Platform v1.0', description: 'Core API, auth, and workspace experience', color: '#2563eb', status: 'active' },
    { id: 2, workspaceId: 1, name: 'Design System', description: 'UI tokens, responsive grid, and accessibility', color: '#0ea5e9', status: 'active' },
    { id: 3, workspaceId: 1, name: 'Customer Onboarding', description: 'Docs, templates, and guided checklists', color: '#10b981', status: 'active' },
  ],
  tasks: [
    {
      id: 1,
      projectId: 1,
      title: 'Design relational database schema',
      description: 'Model users, workspaces, projects, tasks, and comments.',
      status: 'done',
      priority: 'high',
      dueDate: '2026-12-28',
      assigneeId: 1,
      comments: [{ id: 1, authorName: 'Maya Chen', body: 'Schema looks super clean.', createdAt: '2026-12-28' }],
      updatedAt: '2026-12-28',
    },
    {
      id: 2,
      projectId: 1,
      title: 'Implement JWT auth & workspace guards',
      description: 'Secure all project and task endpoints with bearer token verification.',
      status: 'in_progress',
      priority: 'urgent',
      dueDate: '2026-12-31',
      assigneeId: 1,
      comments: [],
      updatedAt: '2026-12-31',
    },
    {
      id: 3,
      projectId: 1,
      title: 'Add task comments & activity timeline',
      description: 'Allow team members to discuss tasks inline inside the task detail modal.',
      status: 'todo',
      priority: 'medium',
      dueDate: '2027-01-04',
      assigneeId: 2,
      comments: [],
      updatedAt: '2026-12-30',
    },
    {
      id: 4,
      projectId: 2,
      title: 'Build responsive Kanban board layout',
      description: 'Three-column board with priority badges, due dates, and quick status actions.',
      status: 'in_progress',
      priority: 'high',
      dueDate: '2027-01-02',
      assigneeId: 2,
      comments: [],
      updatedAt: '2026-12-30',
    },
    {
      id: 5,
      projectId: 2,
      title: 'Audit keyboard navigation & contrast',
      description: 'Ensure WCAG AA contrast across cards, modals, and status pills.',
      status: 'todo',
      priority: 'low',
      dueDate: '2027-01-07',
      assigneeId: 1,
      comments: [],
      updatedAt: '2026-12-29',
    },
    {
      id: 6,
      projectId: 3,
      title: 'Publish interactive quickstart guide',
      description: 'Include one-command local startup and API endpoint examples.',
      status: 'done',
      priority: 'medium',
      dueDate: '2026-12-29',
      assigneeId: 2,
      comments: [],
      updatedAt: '2026-12-29',
    },
  ],
  organizers: [
    { id: 1, name: 'Alex Rivera', email: 'demo@workvia.app', phone: '+1 (555) 201-4400', category: 'Engineering', status: 'Active', workshops: 4, notes: 'Lead platform architect', avatarColor: '#2563eb' },
    { id: 2, name: 'Maya Chen', email: 'maya@workvia.app', phone: '+1 (555) 390-1122', category: 'Design', status: 'Active', workshops: 2, notes: 'Design system & accessibility lead', avatarColor: '#0ea5e9' },
    { id: 3, name: 'Marcus Vance', email: 'marcus@workvia.app', phone: '+1 (555) 482-7710', category: 'Community', status: 'Pending', workshops: 1, notes: 'Community townhall coordinator', avatarColor: '#10b981' },
    { id: 4, name: 'Priya Nair', email: 'priya@workvia.app', phone: '+1 (555) 619-8843', category: 'Operations', status: 'Active', workshops: 5, notes: 'Operations & logistics lead', avatarColor: '#f59e0b' },
    { id: 5, name: 'Liam O’Connor', email: 'liam@workvia.app', phone: '+1 (555) 745-3309', category: 'Engineering', status: 'On Leave', workshops: 2, notes: 'Backend reliability mentor', avatarColor: '#8b5cf6' },
    { id: 6, name: 'Sofia Alvarez', email: 'sofia@workvia.app', phone: '+1 (555) 812-5590', category: 'Community', status: 'Active', workshops: 3, notes: 'Campus outreach coordinator', avatarColor: '#ec4899' },
  ],
  workshops: [
    { id: 1, name: 'Full-Stack API Architecture Sprint', organizer: 'Alex Rivera', category: 'Engineering', location: 'Lab 1 · Innovation Center', date: '2027-01-06', status: 'Scheduled', color: '#2563eb' },
    { id: 2, name: 'Accessible Design Systems Lab', organizer: 'Maya Chen', category: 'Design', location: 'Studio B · Main Campus', date: '2027-01-08', status: 'In Progress', color: '#0ea5e9' },
    { id: 3, name: 'Community Builder Onboarding', organizer: 'Marcus Vance', category: 'Community', location: 'Virtual · Zoom Room A', date: '2026-12-29', status: 'Completed', color: '#10b981' },
    { id: 4, name: 'Q1 Operations & Resource Planning', organizer: 'Priya Nair', category: 'Operations', location: 'Conference Room 302', date: '2027-01-14', status: 'Draft', color: '#f59e0b' },
  ],
  communityNeeds: [
    { id: 1, title: 'Accessible Microphone & Audio Kit', description: 'Wireless lapel mics and live-captioning adapter for monthly community townhalls.', category: 'Equipment', requester: 'Maya Chen', location: 'Hall B · Main Campus', priority: 'urgent', status: 'Open', date: '2026-12-30' },
    { id: 2, title: 'React & API Security Mentors', description: 'Two senior engineers needed for 3-hour Saturday office hours with student builders.', category: 'Mentorship', requester: 'Alex Rivera', location: 'Virtual + Lab 2', priority: 'high', status: 'In Review', date: '2026-12-29' },
    { id: 3, title: 'Weekend Co-working Space Booking', description: 'Quiet 40-seat room with high-speed Wi-Fi for January hackathon sprint.', category: 'Venue', requester: 'Priya Nair', location: 'Innovation Hub', priority: 'medium', status: 'Fulfilled', date: '2026-12-27' },
    { id: 4, title: 'Screen-Reader Usability Testing Stipends', description: 'Micro-grants for 5 community testers reviewing the Design System v1.0.', category: 'Funding', requester: 'Sofia Alvarez', location: 'Remote', priority: 'high', status: 'Open', date: '2026-12-26' },
    { id: 5, title: 'Wheelchair Ramp Signage & Guides', description: 'Clear wayfinding boards for main entrance and elevator access.', category: 'Accessibility', requester: 'Marcus Vance', location: 'North Wing', priority: 'low', status: 'Fulfilled', date: '2026-12-24' },
  ],
  activities: [
    { id: 1, category: 'user_action', actorName: 'Alex Rivera', title: 'Completed database schema design', description: 'Marked "Design relational database schema" as Done in Platform v1.0', statusBadge: 'Done', createdAt: '2026-12-31' },
    { id: 2, category: 'organizer_registration', actorName: 'Maya Chen', title: 'New organizer registered', description: 'Maya Chen joined Workvia HQ as a project organizer', statusBadge: 'Registered', createdAt: '2026-12-31' },
    { id: 3, category: 'workshop_update', actorName: 'Alex Rivera', title: 'Design System workshop updated', description: 'Updated agenda and WCAG AA accessibility checklist for Design System', statusBadge: 'Scheduled', createdAt: '2026-12-31' },
    { id: 4, category: 'community_status', actorName: 'Workvia HQ', title: 'Community status changed to Active Sprint', description: 'All 3 workspace tracks are live for Q1 delivery', statusBadge: 'Active', createdAt: '2026-12-31' },
  ],
  resetCodes: {},
  nextId: 100,
};

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  const copy = JSON.parse(JSON.stringify(INITIAL_DB));
  localStorage.setItem(DB_KEY, JSON.stringify(copy));
  return copy;
}

function saveDb(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone || '',
    role: u.role,
    avatarColor: u.avatarColor || '#2563eb',
  };
}

function currentUserFromToken(db, token) {
  if (!token || !token.startsWith('local-token-')) return db.users[0];
  const id = Number(token.replace('local-token-', ''));
  return db.users.find((u) => u.id === id) || db.users[0];
}

function applyListQuery(items, qs, searchFields) {
  const params = new URLSearchParams(qs);
  let list = [...items];

  const search = (params.get('search') || '').trim().toLowerCase();
  if (search) {
    list = list.filter((item) =>
      searchFields.some((f) => String(item[f] || '').toLowerCase().includes(search))
    );
  }
  for (const key of ['category', 'status', 'priority', 'projectId', 'workspaceId']) {
    const val = params.get(key);
    if (val) {
      list = list.filter((item) => String(item[key]) === String(val));
    }
  }

  const sortBy = params.get('sortBy');
  const sortOrder = params.get('sortOrder') === 'asc' ? 1 : -1;
  if (sortBy) {
    list.sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * sortOrder;
      return String(av || '').localeCompare(String(bv || '')) * sortOrder;
    });
  } else {
    list.sort((a, b) => b.id - a.id);
  }

  const page = Math.max(1, Number(params.get('page')) || 1);
  const limit = Math.max(1, Number(params.get('limit')) || 50);
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const sliced = list.slice((page - 1) * limit, page * limit);
  return { items: sliced, pagination: { page, limit, total, totalPages } };
}

export function handleLocalRequest(path, options = {}, token = null) {
  const db = loadDb();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [cleanPath, qs = ''] = path.split('?');

  // Auth
  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email && u.password === body.password);
    if (!user) throw new Error('Invalid email or password');
    return { token: `local-token-${user.id}`, user: sanitizeUser(user) };
  }
  if (cleanPath === '/auth/register' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists');
    }
    const id = ++db.nextId;
    const newUser = {
      id,
      name: body.name,
      email,
      phone: body.phone || '',
      password: body.password,
      role: 'member',
      avatarColor: '#2563eb',
    };
    db.users.push(newUser);
    db.activities.unshift({
      id: ++db.nextId,
      category: 'organizer_registration',
      actorName: newUser.name,
      title: 'New organizer registered',
      description: `${newUser.name} joined Workvia (${email})`,
      statusBadge: 'Registered',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    saveDb(db);
    return { token: `local-token-${id}`, user: sanitizeUser(newUser) };
  }
  if (cleanPath === '/auth/logout' && method === 'POST') return null;
  if (cleanPath === '/auth/me') return { user: sanitizeUser(currentUserFromToken(db, token)) };
  if (cleanPath === '/auth/users') return { users: db.users.map(sanitizeUser) };
  if (cleanPath === '/auth/forgot-password' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user) throw new Error('No account found with that email address');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    db.resetCodes[email] = code;
    saveDb(db);
    return { message: 'Verification code sent to your email address.', devCode: code };
  }
  if (cleanPath === '/auth/verify-reset-code' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    if (db.resetCodes[email] !== body.code) throw new Error('Invalid verification code');
    return { valid: true };
  }
  if (cleanPath === '/auth/reset-password' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    if (db.resetCodes[email] !== body.code) throw new Error('Invalid verification code');
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (user) user.password = body.newPassword;
    delete db.resetCodes[email];
    saveDb(db);
    return { message: 'Password has been reset successfully.' };
  }

  // Workspaces & Projects
  if (cleanPath === '/workspaces') {
    return { workspaces: db.workspaces };
  }
  if (cleanPath === '/projects' && method === 'GET') {
    const projects = db.projects.map((p) => {
      const projTasks = db.tasks.filter((t) => t.projectId === p.id);
      return {
        ...p,
        totalTasks: projTasks.length,
        completedTasks: projTasks.filter((t) => t.status === 'done').length,
      };
    });
    return { projects };
  }
  if (cleanPath === '/projects' && method === 'POST') {
    const project = {
      id: ++db.nextId,
      workspaceId: body.workspaceId || 1,
      name: body.name,
      description: body.description || '',
      color: body.color || '#2563eb',
      status: 'active',
    };
    db.projects.push(project);
    saveDb(db);
    return { project };
  }

  // Tasks
  if (cleanPath === '/tasks' && method === 'GET') {
    const enriched = db.tasks.map((t) => {
      const proj = db.projects.find((p) => p.id === t.projectId) || {};
      const assignee = db.users.find((u) => u.id === t.assigneeId);
      return {
        ...t,
        projectName: proj.name || 'Project',
        projectColor: proj.color || '#2563eb',
        assigneeName: assignee?.name || null,
        commentCount: (t.comments || []).length,
      };
    });
    const { items } = applyListQuery(enriched, qs, ['title', 'description']);
    return { tasks: items };
  }
  if (cleanPath === '/tasks' && method === 'POST') {
    const task = {
      id: ++db.nextId,
      projectId: Number(body.projectId),
      title: body.title,
      description: body.description || '',
      status: body.status || 'todo',
      priority: body.priority || 'medium',
      dueDate: body.dueDate || null,
      assigneeId: body.assigneeId || 1,
      comments: [],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    db.tasks.unshift(task);
    saveDb(db);
    return { task };
  }
  const taskMatch = cleanPath.match(/^\/tasks\/(\d+)(\/comments)?$/);
  if (taskMatch) {
    const id = Number(taskMatch[1]);
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Task not found');
    if (taskMatch[2] === '/comments' && method === 'POST') {
      const user = currentUserFromToken(db, token);
      const comment = {
        id: ++db.nextId,
        authorName: user.name,
        body: body.body,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      db.tasks[idx].comments = [...(db.tasks[idx].comments || []), comment];
      saveDb(db);
      return { comment };
    }
    if (method === 'GET') return { task: db.tasks[idx] };
    if (method === 'PATCH') {
      db.tasks[idx] = { ...db.tasks[idx], ...body, updatedAt: new Date().toISOString().slice(0, 10) };
      saveDb(db);
      return { task: db.tasks[idx] };
    }
    if (method === 'DELETE') {
      db.tasks.splice(idx, 1);
      saveDb(db);
      return null;
    }
  }

  // Activities
  if (cleanPath === '/activities') {
    const { items } = applyListQuery(db.activities, qs, ['title', 'description', 'actorName']);
    return { activities: items };
  }

  // Organizers
  if (cleanPath === '/organizers' && method === 'GET') {
    const { items, pagination } = applyListQuery(db.organizers, qs, ['name', 'email', 'phone']);
    return { organizers: items, pagination };
  }
  if (cleanPath === '/organizers' && method === 'POST') {
    const organizer = { id: ++db.nextId, avatarColor: '#2563eb', ...body };
    db.organizers.unshift(organizer);
    db.activities.unshift({
      id: ++db.nextId,
      category: 'organizer_registration',
      actorName: organizer.name,
      title: 'Organizer added',
      description: `${organizer.name} added to ${organizer.category}`,
      statusBadge: organizer.status,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    saveDb(db);
    return { organizer };
  }
  const orgMatch = cleanPath.match(/^\/organizers\/(\d+)$/);
  if (orgMatch) {
    const id = Number(orgMatch[1]);
    const idx = db.organizers.findIndex((o) => o.id === id);
    if (idx === -1) throw new Error('Organizer not found');
    if (method === 'PATCH') {
      db.organizers[idx] = { ...db.organizers[idx], ...body };
      saveDb(db);
      return { organizer: db.organizers[idx] };
    }
    if (method === 'DELETE') {
      db.organizers.splice(idx, 1);
      saveDb(db);
      return null;
    }
  }

  // Workshops
  if (cleanPath === '/workshops' && method === 'GET') {
    const { items, pagination } = applyListQuery(db.workshops, qs, ['name', 'organizer', 'location']);
    return { workshops: items, pagination };
  }
  if (cleanPath === '/workshops' && method === 'POST') {
    const workshop = { id: ++db.nextId, color: '#2563eb', ...body };
    db.workshops.unshift(workshop);
    saveDb(db);
    return { workshop };
  }
  const wsMatch = cleanPath.match(/^\/workshops\/(\d+)$/);
  if (wsMatch) {
    const id = Number(wsMatch[1]);
    const idx = db.workshops.findIndex((w) => w.id === id);
    if (idx === -1) throw new Error('Workshop not found');
    if (method === 'PATCH') {
      db.workshops[idx] = { ...db.workshops[idx], ...body };
      saveDb(db);
      return { workshop: db.workshops[idx] };
    }
    if (method === 'DELETE') {
      db.workshops.splice(idx, 1);
      saveDb(db);
      return null;
    }
  }

  // Community Needs
  if (cleanPath === '/community-needs' && method === 'GET') {
    const { items, pagination } = applyListQuery(db.communityNeeds, qs, ['title', 'description', 'requester', 'location']);
    return { needs: items, pagination };
  }
  if (cleanPath === '/community-needs' && method === 'POST') {
    const need = { id: ++db.nextId, date: new Date().toISOString().slice(0, 10), ...body };
    db.communityNeeds.unshift(need);
    saveDb(db);
    return { need };
  }
  const needMatch = cleanPath.match(/^\/community-needs\/(\d+)$/);
  if (needMatch) {
    const id = Number(needMatch[1]);
    const idx = db.communityNeeds.findIndex((n) => n.id === id);
    if (idx === -1) throw new Error('Community need not found');
    if (method === 'PATCH') {
      db.communityNeeds[idx] = { ...db.communityNeeds[idx], ...body };
      saveDb(db);
      return { need: db.communityNeeds[idx] };
    }
    if (method === 'DELETE') {
      db.communityNeeds.splice(idx, 1);
      saveDb(db);
      return null;
    }
  }

  throw new Error(`Unsupported offline route: ${cleanPath}`);
}
