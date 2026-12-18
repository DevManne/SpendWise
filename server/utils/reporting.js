import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { toRupees } from './money.js';

// month is 1-12; Date.UTC handles values outside that range.
export const monthRange = (year, month, span = 1) => ({
  $gte: new Date(Date.UTC(year, month - 1, 1)),
  $lt: new Date(Date.UTC(year, month - 1 + span, 1)),
});
export const period = (data) => {
  const now = new Date();
  return { month: data.month ?? now.getUTCMonth() + 1, year: data.year ?? now.getUTCFullYear() };
};
export const sumBy = (match, key) =>
  Transaction.aggregate([{ $match: match }, { $group: { _id: key, total: { $sum: '$amount' }, count: { $sum: 1 } } }]);

const usage = (limit, spent) => ({
  spent: toRupees(spent),
  remaining: toRupees(limit - spent),
  percentUsed: Math.round((spent / limit) * 1000) / 10,
  status: spent > limit ? 'exceeded' : spent >= limit * 0.8 ? 'warning' : 'ok',
});

export async function budgetReport(userId, month, year) {
  const [budgets, rows] = await Promise.all([
    Budget.find({ userId, month, year }).sort('category'),
    sumBy({ userId, type: 'expense', date: monthRange(year, month) }, '$category'),
  ]);
  const spent = Object.fromEntries(rows.map((r) => [r._id, r.total]));
  const allSpent = rows.reduce((sum, r) => sum + r.total, 0);
  const spentFor = (category) => (category === 'Overall' ? allSpent : spent[category] ?? 0);
  const items = budgets.map((b) => ({ ...b.toJSON(), ...usage(b.amount, spentFor(b.category)) }));
  // Headline figure: the Overall budget if set, otherwise the category budgets combined.
  const overall = budgets.find((b) => b.category === 'Overall');
  const limit = overall ? overall.amount : budgets.reduce((sum, b) => sum + b.amount, 0);
  const used = overall ? allSpent : budgets.reduce((sum, b) => sum + spentFor(b.category), 0);
  return { items, summary: limit ? { amount: toRupees(limit), ...usage(limit, used) } : null };
}

export async function monthlySeries(userId, month, year, months) {
  const rows = await sumBy(
    { userId, date: monthRange(year, month - months + 1, months) },
    { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
  );
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(Date.UTC(year, month - months + i, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const total = (type) => rows.find((r) => r._id.year === y && r._id.month === m && r._id.type === type)?.total ?? 0;
    const income = total('income');
    const expense = total('expense');
    return { year: y, month: m, income: toRupees(income), expense: toRupees(expense), savings: toRupees(income - expense) };
  });
}

export async function categoryBreakdown(match) {
  const rows = await sumBy(match, '$category');
  const all = rows.reduce((sum, r) => sum + r.total, 0);
  return rows.sort((a, b) => b.total - a.total)
    .map((r) => ({ category: r._id, total: toRupees(r.total), percent: Math.round((r.total / all) * 1000) / 10 }));
}
