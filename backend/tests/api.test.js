const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';

const app = require('../app');
const User = require('../models/User');
const Task = require('../models/Task');
const RevokedToken = require('../models/RevokedToken');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Task.deleteMany({}),
    RevokedToken.deleteMany({}),
  ]);
});

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Alice Tester',
    email: 'alice@example.com',
    password: 'Password123!',
    confirmPassword: 'Password123!',
    ...overrides,
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return res;
}

describe('Authentication API', () => {
  test('registers a new user, hashes password, and excludes password from response', async () => {
    const res = await registerUser();
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({
      name: 'Alice Tester',
      email: 'alice@example.com',
    });
    expect(res.body.user.password).toBeUndefined();

    const dbUser = await User.findById(res.body.user.id).select('+password');
    expect(dbUser.password).not.toBe('Password123!');
  });

  test('rejects duplicate email registration', async () => {
    await registerUser();
    const dup = await registerUser({ name: 'Alice Clone' });
    expect(dup.status).toBe(409);
    expect(dup.body.success).toBe(false);
  });

  test('logs in valid user and rejects invalid credentials', async () => {
    await registerUser();

    const ok = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();

    const bad = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword!',
    });
    expect(bad.status).toBe(401);
  });

  test('rejects unauthenticated requests and revokes token on logout', async () => {
    const noAuth = await request(app).get('/api/tasks');
    expect(noAuth.status).toBe(401);

    const reg = await registerUser();
    const token = reg.body.token;

    const meBefore = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meBefore.status).toBe(200);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const meAfter = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meAfter.status).toBe(401);
  });
});

describe('Task Management, Dashboard Stats, Search & Filtering', () => {
  test('creates, views, edits, completes, reopens, and deletes tasks with accurate stats', async () => {
    const reg = await registerUser();
    const token = reg.body.token;

    const futureDue = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    const pastDue = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();

    const upcomingRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Prepare sprint deck',
        description: 'Finalize slides for Friday demo',
        priority: 'high',
        dueAt: futureDue,
      });
    expect(upcomingRes.status).toBe(201);
    expect(upcomingRes.body.task.status).toBe('upcoming');

    const overdueRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Submit expense report',
        description: 'Upload travel receipts',
        priority: 'medium',
        dueAt: pastDue,
      });
    expect(overdueRes.status).toBe(201);
    expect(overdueRes.body.task.status).toBe('overdue');

    const listRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.stats).toEqual({
      total: 2,
      pending: 2,
      completed: 0,
      overdue: 1,
      upcoming: 1,
    });

    // Complete the overdue task -> should no longer be counted as overdue or pending
    const completeRes = await request(app)
      .patch(`/api/tasks/${overdueRes.body.task.id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ completed: true });
    expect(completeRes.status).toBe(200);
    expect(completeRes.body.task.completed).toBe(true);
    expect(completeRes.body.task.status).toBe('completed');

    const afterCompleteList = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(afterCompleteList.body.stats).toEqual({
      total: 2,
      pending: 1,
      completed: 1,
      overdue: 0,
      upcoming: 1,
    });

    // Reopen the task
    const reopenRes = await request(app)
      .patch(`/api/tasks/${overdueRes.body.task.id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ completed: false });
    expect(reopenRes.status).toBe(200);
    expect(reopenRes.body.task.status).toBe('overdue');

    // View single task
    const viewRes = await request(app)
      .get(`/api/tasks/${upcomingRes.body.task.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(viewRes.status).toBe(200);
    expect(viewRes.body.task.title).toBe('Prepare sprint deck');

    // Edit task
    const editRes = await request(app)
      .put(`/api/tasks/${upcomingRes.body.task.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Prepare updated sprint deck',
        priority: 'low',
      });
    expect(editRes.status).toBe(200);
    expect(editRes.body.task.title).toBe('Prepare updated sprint deck');
    expect(editRes.body.task.priority).toBe('low');

    // Search & filter
    const searchRes = await request(app)
      .get('/api/tasks?search=receipts&status=overdue')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.tasks).toHaveLength(1);
    expect(searchRes.body.tasks[0].title).toBe('Submit expense report');

    // Delete task
    const deleteRes = await request(app)
      .delete(`/api/tasks/${upcomingRes.body.task.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    expect(afterDelete.body.tasks).toHaveLength(1);
  });
});

describe('Critical Security: Strict User Data Isolation', () => {
  test('prevents User B from viewing, editing, completing, reopening, or deleting User A tasks', async () => {
    const userARes = await registerUser({
      name: 'User A',
      email: 'usera@example.com',
    });
    const userBRes = await registerUser({
      name: 'User B',
      email: 'userb@example.com',
    });

    const tokenA = userARes.body.token;
    const tokenB = userBRes.body.token;

    // Even if someone attempts to spoof userId in payload, server enforces authenticated User A
    const createRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'User A Confidential Task',
        description: 'Private roadmap notes',
        priority: 'high',
        dueAt: new Date(Date.now() + 86400000).toISOString(),
        userId: userBRes.body.user.id,
      });

    expect(createRes.status).toBe(201);
    const taskAId = createRes.body.task.id;

    // Verify DB record actually belongs to User A
    const dbTask = await Task.findById(taskAId);
    expect(dbTask.userId.toString()).toBe(userARes.body.user.id);

    // User B lists tasks -> must not see User A's task
    const listB = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.tasks).toHaveLength(0);
    expect(listB.body.stats.total).toBe(0);

    // User B tries to get User A's task by ID -> rejected
    const getB = await request(app)
      .get(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(getB.status).toBe(404);

    // User B tries to edit User A's task -> rejected
    const putB = await request(app)
      .put(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ title: 'Tampered Title' });
    expect(putB.status).toBe(404);

    // User B tries to complete User A's task -> rejected
    const statusB = await request(app)
      .patch(`/api/tasks/${taskAId}/status`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ completed: true });
    expect(statusB.status).toBe(404);

    // User B tries to delete User A's task -> rejected
    const delB = await request(app)
      .delete(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(delB.status).toBe(404);

    // Verify User A's task remains intact
    const verifyA = await request(app)
      .get(`/api/tasks/${taskAId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(verifyA.status).toBe(200);
    expect(verifyA.body.task.title).toBe('User A Confidential Task');
    expect(verifyA.body.task.completed).toBe(false);
  });
});

describe('Profile Management API', () => {
  test('views profile, updates name/email, and changes password', async () => {
    const reg = await registerUser();
    const token = reg.body.token;

    const getRes = await request(app)
      .get('/api/profile')
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.user.email).toBe('alice@example.com');

    const updateRes = await request(app)
      .put('/api/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'Alice Updated',
        email: 'alice.updated@example.com',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.name).toBe('Alice Updated');
    expect(updateRes.body.user.email).toBe('alice.updated@example.com');

    const wrongCurrPw = await request(app)
      .put('/api/profile/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'WrongPassword',
        newPassword: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      });
    expect(wrongCurrPw.status).toBe(400);

    const changePw = await request(app)
      .put('/api/profile/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Password123!',
        newPassword: 'NewPassword123!',
        confirmPassword: 'NewPassword123!',
      });
    expect(changePw.status).toBe(200);

    const loginWithNew = await request(app).post('/api/auth/login').send({
      email: 'alice.updated@example.com',
      password: 'NewPassword123!',
    });
    expect(loginWithNew.status).toBe(200);
  });
});
