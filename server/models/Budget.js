import mongoose from 'mongoose';
import { toRupees } from '../utils/money.js';
import { CATEGORIES } from '../utils/constants.js';
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true, enum: ['Overall', ...CATEGORIES.expense] },
  amount: { type: Number, required: true, min: 1, validate: Number.isInteger },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true, min: 2000, max: 2100 },
}, {
  timestamps: true,
  toJSON: { versionKey: false, transform: (doc, ret) => ({ ...ret, amount: toRupees(ret.amount) }) },
});
schema.index({ userId: 1, year: 1, month: 1, category: 1 }, { unique: true });
export default mongoose.model('Budget', schema);
