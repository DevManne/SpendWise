import Transaction from '../models/Transaction.js';
import { toRupees } from '../utils/money.js';
import { budgetReport, categoryBreakdown, monthlySeries, monthRange, period, sumBy } from '../utils/reporting.js';

export async function dashboard(req, res) {
  const userId = req.user._id;
  const { month, year } = period(req.data);
  const [totals, trend, categories, budgets, recent] = await Promise.all([
    sumBy({ userId }, '$type'),
    monthlySeries(userId, month, year, 6),
    categoryBreakdown({ userId, type: 'expense', date: monthRange(year, month) }),
    budgetReport(userId, month, year),
    Transaction.find({ userId }).sort('-date -createdAt').limit(5),
  ]);
  const of = (type) => totals.find((t) => t._id === type)?.total ?? 0;
  res.json({ success: true, data: {
    totalIncome: toRupees(of('income')),
    totalExpenses: toRupees(of('expense')),
    balance: toRupees(of('income') - of('expense')),
    transactionCount: totals.reduce((sum, t) => sum + t.count, 0),
    summary: trend.at(-1),
    budget: budgets.summary,
    trend, categories, recent,
  } });
}
export async function monthly(req, res) {
  const { month, year } = period(req.data);
  res.json({ success: true, data: await monthlySeries(req.user._id, month, year, req.data.months ?? 6) });
}
export async function categories(req, res) {
  const { type = 'expense', from, to } = req.data;
  const match = { userId: req.user._id, type };
  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = new Date(`${from}T00:00:00Z`);
    if (to) match.date.$lte = new Date(`${to}T00:00:00Z`);
  }
  res.json({ success: true, data: await categoryBreakdown(match) });
}
