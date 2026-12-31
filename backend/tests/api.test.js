import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';
import { seedDatabase } from '../src/db/seed.js';

describe('Workvia API integration', () => {
  let db;
  let server;
  let baseUrl;
  let token;

  before(async () => {
    db = await createDatabase({ client: 'sqlite', dbPath: ':memory:' });
    await seedDatabase(db);
    const app = createApp(db);
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
  });

  it('returns health status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'workvia-api');
  });

  it('logs in seeded demo user and rejects unauthenticated requests', async () => {
    const unauth = await fetch(`${baseUrl}/api/projects`);
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@workvia.app', password: 'workvia123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.ok(loginBody.token);
    assert.equal(loginBody.user.email, 'demo@workvia.app');
    token = loginBody.token;
  });

  it('creates a project, creates/updates/comments/deletes a task', async () => {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const wsRes = await fetch(`${baseUrl}/api/workspaces`, { headers });
    assert.equal(wsRes.status, 200);
    const { workspaces } = await wsRes.json();
    assert.ok(workspaces.length >= 1);

    const projRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        workspaceId: workspaces[0].id,
        name: 'Mobile Companion',
        description: 'iOS and Android client',
        color: '#f59e0b',
      }),
    });
    assert.equal(projRes.status, 201);
    const { project } = await projRes.json();

    const taskRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        projectId: project.id,
        title: 'Set up push notifications',
        priority: 'high',
        status: 'todo',
      }),
    });
    assert.equal(taskRes.status, 201);
    const { task } = await taskRes.json();
    assert.equal(task.status, 'todo');

    const patchRes = await fetch(`${baseUrl}/api/tasks/${task.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ status: 'done' }),
    });
    assert.equal(patchRes.status, 200);
    const updated = await patchRes.json();
    assert.equal(updated.task.status, 'done');

    const commentRes = await fetch(`${baseUrl}/api/tasks/${task.id}/comments`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ body: 'Verified on test device.' }),
    });
    assert.equal(commentRes.status, 201);

    const detailRes = await fetch(`${baseUrl}/api/tasks/${task.id}`, { headers });
    const detail = await detailRes.json();
    assert.equal(detail.task.comments.length, 1);

    const delRes = await fetch(`${baseUrl}/api/tasks/${task.id}`, { method: 'DELETE', headers });
    assert.equal(delRes.status, 204);
  });

  it('registers a new user with phone number', async () => {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Lee',
        email: 'jordan@workvia.app',
        phone: '+1 555 010 9988',
        password: 'StrongPassword!9',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.ok(regBody.token);
    assert.equal(regBody.user.phone, '+1 555 010 9988');
  });

  it('completes forgot-password email verification and password reset flow', async () => {
    const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maya@workvia.app' }),
    });
    assert.equal(forgotRes.status, 200);
    const { devCode } = await forgotRes.json();
    assert.equal(devCode.length, 6);

    const verifyRes = await fetch(`${baseUrl}/api/auth/verify-reset-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maya@workvia.app', code: devCode }),
    });
    assert.equal(verifyRes.status, 200);

    const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'maya@workvia.app',
        code: devCode,
        newPassword: 'NewSecurePassword9!',
      }),
    });
    assert.equal(resetRes.status, 200);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maya@workvia.app', password: 'NewSecurePassword9!' }),
    });
    assert.equal(loginRes.status, 200);
  });

  it('validates invalid registration input and revokes JWT session on logout', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
    });
    assert.equal(badRes.status, 400);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(logoutRes.status, 204);

    const meAfterLogout = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meAfterLogout.status, 401);
  });

  it('returns categorized recent activities including organizer registrations', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@workvia.app', password: 'workvia123' }),
    });
    const { token: freshToken } = await loginRes.json();

    const actRes = await fetch(`${baseUrl}/api/activities`, {
      headers: { Authorization: `Bearer ${freshToken}` },
    });
    assert.equal(actRes.status, 200);
    const { activities } = await actRes.json();
    assert.ok(activities.length >= 4);

    const orgRes = await fetch(`${baseUrl}/api/activities?category=organizer_registration`, {
      headers: { Authorization: `Bearer ${freshToken}` },
    });
    const orgData = await orgRes.json();
    assert.ok(orgData.activities.some((a) => a.category === 'organizer_registration'));
  });

  it('persists organizers, workshops, and community needs via REST APIs', async () => {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'demo@workvia.app', password: 'workvia123' }),
    });
    const { token: freshToken } = await loginRes.json();
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` };

    const orgCreate = await fetch(`${baseUrl}/api/organizers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: 'Devon Brooks',
        email: 'devon@workvia.app',
        phone: '+1 555 901 2233',
        category: 'Engineering',
      }),
    });
    assert.equal(orgCreate.status, 201);

    const wsCreate = await fetch(`${baseUrl}/api/workshops`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: 'MySQL Scaling Clinic',
        organizer: 'Devon Brooks',
        category: 'Engineering',
        location: 'Room 404',
        date: '2027-01-20',
      }),
    });
    assert.equal(wsCreate.status, 201);

    const needCreate = await fetch(`${baseUrl}/api/community-needs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: 'Projector Adapter',
        requester: 'Devon Brooks',
        category: 'Equipment',
        priority: 'high',
      }),
    });
    assert.equal(needCreate.status, 201);

    // Server-side search, sorting, filtering, pagination & validation
    const orgList = await fetch(
      `${baseUrl}/api/organizers?search=devon&sortBy=name&sortOrder=asc&page=1&limit=5`,
      { headers }
    );
    assert.equal(orgList.status, 200);
    const orgPayload = await orgList.json();
    assert.equal(orgPayload.organizers.length, 1);
    assert.equal(orgPayload.pagination.page, 1);
    assert.equal(orgPayload.pagination.total, 1);

    const invalidOrg = await fetch(`${baseUrl}/api/organizers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: 'A', email: 'bad', phone: 'x' }),
    });
    assert.equal(invalidOrg.status, 400);
  });
});
