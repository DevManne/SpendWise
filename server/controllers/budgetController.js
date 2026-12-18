import Budget from '../models/Budget.js';
import { toPaise } from '../utils/money.js';
import { httpError } from '../utils/httpError.js';
import { budgetReport, period } from '../utils/reporting.js';

const toDoc = ({ category, amount, month, year }) => ({ category, month, year, amount: toPaise(amount) });
const found = (doc) => { if (!doc) throw httpError(404, 'Budget not found'); return doc; };

export async function create(req, res) {
  const doc = await Budget.create({ ...toDoc(req.data), userId: req.user._id });
  res.status(201).json({ success: true, data: doc });
}
export async function list(req, res) {
  const { month, year } = period(req.data);
  res.json({ success: true, data: await budgetReport(req.user._id, month, year) });
}
export async function update(req, res) {
  const doc = await Budget.findOneAndUpdate({ _id: req.data.id, userId: req.user._id }, toDoc(req.data), { returnDocument: 'after', runValidators: true });
  res.json({ success: true, data: found(doc) });
}
export async function remove(req, res) {
  found(await Budget.findOneAndDelete({ _id: req.data.id, userId: req.user._id }));
  res.json({ success: true });
}
