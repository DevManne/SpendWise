import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import User from '../models/User.js';

process.env.JWT_SECRET = 'test-only-secret';
const app = createApp({ clientOrigin: 'http://localhost:5173' });
const alice = request.agent(app);
const bob = request.agent(app);
const account = (name) => ({ name, email: `${name}@example.com`, password: 'password123' });
const lunch = { title: 'Lunch', amount: '10.29', type: 'expense', category: 'Food', paymentMethod: 'UPI', date: '2026-12-01' };
let server, txId;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
  await User.init();
}, 120_000);
afterAll(async () => { await mongoose.disconnect(); await server?.stop(); });

describe('auth', () => {
  it('registers with a hashed password and httpOnly cookie', async () => {
    const res = await alice.post('/api/auth/register').send(account('alice'));
    expect(res.status).toBe(201);
    expect(res.body.data.password).toBeUndefined();
    expect(res.headers['set-cookie'][0]).toMatch(/HttpOnly/);
    expect((await User.findOne().select('+password')).password).not.toBe('password123');
    await bob.post('/api/auth/register').send(account('bobby'));
  });
  it('rejects a duplicate email', async () => {
    expect((await request(app).post('/api/auth/register').send(account('alice'))).status).toBe(409);
  });
  it('logs in, and rejects a wrong password', async () => {
    const { email, password } = account('alice');
    expect((await request(app).post('/api/auth/login').send({ email, password })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email, password: 'nope-nope' })).status).toBe(401);
  });
  it('blocks requests without a session', async () => {
    expect((await request(app).get('/api/transactions')).status).toBe(401);
  });
  it('ends old sessions after a password change', async () => {
    const other = request.agent(app);
    await other.post('/api/auth/login').send(account('alice'));
    const res = await alice.put('/api/auth/change-password').send({ currentPassword: 'password123', newPassword: 'password456' });
    expect(res.status).toBe(200);
    expect((await other.get('/api/auth/me')).status).toBe(401);
    expect((await alice.get('/api/auth/me')).status).toBe(200);
  });
});

describe('transactions', () => {
  it('creates one owned by the session user, ignoring a supplied userId', async () => {
    const res = await alice.post('/api/transactions').send({ ...lunch, userId: '000000000000000000000000' });
    expect(res.status).toBe(201);
    expect(res.body.data.amount).toBe(10.29);
    expect(res.body.data.userId).not.toBe('000000000000000000000000');
    txId = res.body.data._id;
  });
  it('rejects bad input and bad ids', async () => {
    const res = await alice.post('/api/transactions').send({ ...lunch, amount: '-5', category: 'Salary', date: '2026-02-30' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field).sort()).toEqual(['amount', 'category', 'date']);
    expect((await alice.get('/api/transactions/abc')).status).toBe(400);
  });
  it('searches and filters', async () => {
    const hit = await alice.get('/api/transactions?search=lun&type=expense&from=2026-12-01&to=2026-12-01');
    expect(hit.body.pagination.total).toBe(1);
    expect((await alice.get('/api/transactions?search=.*')).body.pagination.total).toBe(0);
  });
  it('hides records from other users', async () => {
    expect((await bob.get('/api/transactions')).body.data).toEqual([]);
    expect((await bob.get(`/api/transactions/${txId}`)).status).toBe(404);
    expect((await bob.put(`/api/transactions/${txId}`).send(lunch)).status).toBe(404);
    expect((await bob.delete(`/api/transactions/${txId}`)).status).toBe(404);
  });
  it('updates and deletes', async () => {
    const res = await alice.put(`/api/transactions/${txId}`).send({ ...lunch, title: 'Dinner' });
    expect(res.body.data.title).toBe('Dinner');
    expect((await alice.delete(`/api/transactions/${txId}`)).status).toBe(200);
    expect((await alice.get(`/api/transactions/${txId}`)).status).toBe(404);
  });
});
