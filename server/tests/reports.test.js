import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import User from '../models/User.js';
import Budget from '../models/Budget.js';

process.env.JWT_SECRET = 'test-only-secret';
const app = createApp({ clientOrigin: 'http://localhost:5173' });
const alice = request.agent(app);
const bob = request.agent(app);
const food = { category: 'Food', amount: 100, month: 12, year: 2026 };
const add = (type, category, amount, date) =>
  alice.post('/api/transactions').send({ title: category, type, category, amount, date, paymentMethod: 'UPI' }).expect(201);
let server, budgetId;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
  await Promise.all([User.init(), Budget.init()]);
  for (const [agent, name] of [[alice, 'alice'], [bob, 'bobby']]) {
    await agent.post('/api/auth/register').send({ name, email: `${name}@example.com`, password: 'password123' }).expect(201);
  }
  await add('income', 'Salary', 1000, '2026-12-01');
  await add('expense', 'Food', 0.1, '2026-12-01');
  await add('expense', 'Food', 0.2, '2026-12-31');
  await add('expense', 'Travel', 200, '2026-12-10');
  await add('expense', 'Food', 50, '2026-11-30');
}, 120_000);
afterAll(async () => { await mongoose.disconnect(); await server?.stop(); });

describe('budgets', () => {
  it('creates one and rejects a duplicate', async () => {
    budgetId = (await alice.post('/api/budgets').send(food).expect(201)).body.data._id;
    await alice.post('/api/budgets').send(food).expect(409);
  });
  it('calculates utilization from that month only, without rounding drift', async () => {
    const { body } = await alice.get('/api/budgets?month=12&year=2026').expect(200);
    expect(body.data.items[0]).toMatchObject({ spent: 0.3, remaining: 99.7, percentUsed: 0.3, status: 'ok' });
  });
  it('flags warning and exceeded levels', async () => {
    const status = async (amount) => {
      await alice.put(`/api/budgets/${budgetId}`).send({ ...food, amount }).expect(200);
      return (await alice.get('/api/budgets?month=12&year=2026')).body.data.items[0].status;
    };
    expect(await status(0.35)).toBe('warning');
    expect(await status(0.25)).toBe('exceeded');
  });
  it('is private to its owner, and can be deleted', async () => {
    await bob.put(`/api/budgets/${budgetId}`).send(food).expect(404);
    await bob.delete(`/api/budgets/${budgetId}`).expect(404);
    await alice.delete(`/api/budgets/${budgetId}`).expect(200);
  });
});

describe('analytics', () => {
  it('computes dashboard totals, balance and savings', async () => {
    const { body } = await alice.get('/api/analytics/dashboard?month=12&year=2026').expect(200);
    expect(body.data).toMatchObject({ totalIncome: 1000, totalExpenses: 250.3, balance: 749.7, transactionCount: 5 });
    expect(body.data.summary).toMatchObject({ income: 1000, expense: 200.3, savings: 799.7 });
  });
  it('zero-fills months across a year boundary', async () => {
    const { body } = await alice.get('/api/analytics/monthly?month=1&year=2027&months=3');
    expect(body.data.map((r) => [r.month, r.expense])).toEqual([[11, 50], [12, 200.3], [1, 0]]);
  });
  it('totals categories in a date range', async () => {
    const { body } = await alice.get('/api/analytics/categories?from=2026-12-01&to=2026-12-31');
    expect(body.data.map((r) => [r.category, r.total])).toEqual([['Travel', 200], ['Food', 0.3]]);
  });
  it('shows another user nothing', async () => {
    const { body } = await bob.get('/api/analytics/dashboard');
    expect(body.data).toMatchObject({ balance: 0, transactionCount: 0, recent: [] });
  });
});
