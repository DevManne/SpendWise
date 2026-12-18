import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import User from '../models/User.js';

process.env.JWT_SECRET = 'test-only-secret';
const app = createApp({ clientOrigin: 'http://localhost:5173' });
const agent = request.agent(app);
const account = (name) => ({ name, email: `${name}@example.com`, password: 'password123' });
let server;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
  await User.init();
  await request(app).post('/api/auth/register').send(account('carol')).expect(201);
  await agent.post('/api/auth/register').send(account('dave')).expect(201);
}, 120_000);
afterAll(async () => { await mongoose.disconnect(); await server?.stop(); });

describe('edge cases', () => {
  it('treats emails as case-insensitive', async () => {
    await request(app).post('/api/auth/register').send({ ...account('carol'), email: 'CAROL@example.com' }).expect(409);
  });
  it('rejects taking another account email', async () => {
    await agent.put('/api/auth/profile').send({ name: 'dave', email: 'carol@example.com' }).expect(409);
  });
  it('rejects query operators in login', async () => {
    await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: 'password123' }).expect(400);
  });
  it('rejects malformed JSON and forged tokens', async () => {
    await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad').expect(400);
    await request(app).get('/api/auth/me').set('Cookie', 'token=forged').expect(401);
  });
  it('rejects out-of-range paging and periods', async () => {
    await agent.get('/api/transactions?limit=1000').expect(400);
    await agent.get('/api/budgets?month=13').expect(400);
  });
  it('clears the session on logout', async () => {
    await agent.post('/api/auth/logout').expect(200);
    await agent.get('/api/auth/me').expect(401);
  });
});
