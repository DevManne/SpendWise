import Transaction from '../models/Transaction.js';
import { toPaise } from '../utils/money.js';
import { httpError } from '../utils/httpError.js';

const toDoc = ({ date, amount, description = '', ...rest }) =>
  ({ ...rest, description, amount: toPaise(amount), date: new Date(`${date}T00:00:00Z`) });
// Every lookup is scoped to the owner, so other users' records look missing.
const owned = (req) => ({ _id: req.data.id, userId: req.user._id });
const found = (doc) => { if (!doc) throw httpError(404, 'Transaction not found'); return doc; };

export async function create(req, res) {
  const doc = await Transaction.create({ ...toDoc(req.data), userId: req.user._id });
  res.status(201).json({ success: true, data: doc });
}
export async function list(req, res) {
  const { search, category, type, from, to, sort = '-date', page = 1, limit = 10 } = req.data;
  const filter = { userId: req.user._id };
  if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) filter.category = category;
  if (type) filter.type = type;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(`${from}T00:00:00Z`);
    if (to) filter.date.$lte = new Date(`${to}T00:00:00Z`);
  }
  const [items, total] = await Promise.all([
    Transaction.find(filter).sort(`${sort} _id`).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}
export async function get(req, res) {
  res.json({ success: true, data: found(await Transaction.findOne(owned(req))) });
}
export async function update(req, res) {
  const { id, ...fields } = req.data;
  const doc = await Transaction.findOneAndUpdate(owned(req), toDoc(fields), { returnDocument: 'after', runValidators: true });
  res.json({ success: true, data: found(doc) });
}
export async function remove(req, res) {
  found(await Transaction.findOneAndDelete(owned(req)));
  res.json({ success: true });
}
