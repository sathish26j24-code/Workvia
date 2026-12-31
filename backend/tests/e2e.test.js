import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';

describe('Workvia End-to-End Suite (Auth, CRUD, Reports, Persistence & Logs)', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'workvia-e2e-'));
  const dbPath = path.join(tmpDir, 'e2e.db');

  let db;
  let server;
  let baseUrl;
  let authHeaders;

  async function startServer() {
    db = await createDatabase({ client: 'sqlite', dbPath });
    await seedDatabase(db);
    const app = createApp(db);
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  }

  async function stopServer() {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      server = null;
    }
    if (db) {
      await db.close();
      db = null;
    }
  }

  before(async () => {
    await startServer();
  });

  after(async () => {
    await stopServer();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('1. Registers a new user, rejects duplicate email, and logs in', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'E2E Tester',
        email: 'e2e@workvia.app',
        phone: '+1 555 888 9999',
        password: 'SecurePassword!2026',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.user.phone, '+1 555 888 9999');

    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate',
        email: 'e2e@workvia.app',
        password: 'SecurePassword!2026',
      }),
    });
    assert.equal(dupRes.status, 409);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2e@workvia.app', password: 'SecurePassword!2026' }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.ok(loginBody.token);
    authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginBody.token}`,
    };
  });

  it('2. Tests Organizer Management full CRUD, search, sort & pagination', async () => {
    const createRes = await fetch(`${baseUrl}/api/organizers`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'Zara Quinn',
        email: 'zara@workvia.app',
        phone: '+1 555 777 1234',
        category: 'Design',
        status: 'Active',
        workshops: 3,
      }),
    });
    assert.equal(createRes.status, 201);
    const { organizer } = await createRes.json();

    const searchRes = await fetch(
      `${baseUrl}/api/organizers?search=zara&category=Design&sortBy=name&sortOrder=asc&page=1&limit=5`,
      { headers: authHeaders }
    );
    assert.equal(searchRes.status, 200);
    const searchBody = await searchRes.json();
    assert.equal(searchBody.organizers.length, 1);
    assert.equal(searchBody.pagination.total, 1);

    const patchRes = await fetch(`${baseUrl}/api/organizers/${organizer.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Pending', workshops: 4 }),
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json();
    assert.equal(updated.organizer.status, 'Pending');
    assert.equal(updated.organizer.workshops, 4);

    const delRes = await fetch(`${baseUrl}/api/organizers/${organizer.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delRes.status, 204);
  });

  it('3. Tests Workshop Management full CRUD and filtering', async () => {
    const createRes = await fetch(`${baseUrl}/api/workshops`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: 'E2E Architecture Workshop',
        organizer: 'E2E Tester',
        category: 'Engineering',
        location: 'Room 101',
        date: '2027-02-01',
        status: 'Scheduled',
      }),
    });
    assert.equal(createRes.status, 201);
    const { workshop } = await createRes.json();

    const listRes = await fetch(`${baseUrl}/api/workshops?search=E2E&status=Scheduled`, {
      headers: authHeaders,
    });
    const listBody = await listRes.json();
    assert.equal(listBody.workshops.length, 1);

    const patchRes = await fetch(`${baseUrl}/api/workshops/${workshop.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Completed' }),
    });
    assert.equal(patchRes.status, 200);
    assert.equal((await patchRes.json()).workshop.status, 'Completed');
  });

  it('4. Tests Community Needs full CRUD and status transitions', async () => {
    const createRes = await fetch(`${baseUrl}/api/community-needs`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'E2E Accessibility Captions',
        description: 'Live captions for townhall',
        category: 'Accessibility',
        requester: 'E2E Tester',
        location: 'Main Hall',
        priority: 'urgent',
        status: 'Open',
      }),
    });
    assert.equal(createRes.status, 201);
    const { need } = await createRes.json();

    const patchRes = await fetch(`${baseUrl}/api/community-needs/${need.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ status: 'Fulfilled' }),
    });
    assert.equal(patchRes.status, 200);
    assert.equal((await patchRes.json()).need.status, 'Fulfilled');
  });

  it('5. Tests Reports metrics and Application Activity Logs', async () => {
    const projRes = await fetch(`${baseUrl}/api/projects`, { headers: authHeaders });
    assert.equal(projRes.status, 200);
    const { projects } = await projRes.json();
    assert.ok(projects.length >= 3);

    const actRes = await fetch(`${baseUrl}/api/activities`, { headers: authHeaders });
    assert.equal(actRes.status, 200);
    const { activities } = await actRes.json();
    const categories = new Set(activities.map((a) => a.category));
    assert.ok(categories.has('organizer_registration'));
    assert.ok(categories.has('workshop_update'));
    assert.ok(categories.has('community_status'));
    assert.ok(categories.has('user_action'));
  });

  it('6. Verifies database persistence across server & DB restart', async () => {
    await stopServer();
    await startServer();

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'e2e@workvia.app', password: 'SecurePassword!2026' }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = await loginRes.json();
    const headers = { Authorization: `Bearer ${token}` };

    const wsRes = await fetch(`${baseUrl}/api/workshops?search=E2E`, { headers });
    assert.equal((await wsRes.json()).workshops.length, 1);

    const needRes = await fetch(`${baseUrl}/api/community-needs?search=Captions`, { headers });
    assert.equal((await needRes.json()).needs.length, 1);
  });
});
