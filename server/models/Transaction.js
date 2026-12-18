import mongoose from 'mongoose';
import { toRupees } from '../utils/money.js';
import { PAYMENT_METHODS } from '../utils/constants.js';
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  amount: { type: Number, required: true, min: 1, validate: Number.isInteger },
  type: { type: String, required: true, enum: ['income', 'expense'] },
  category: { type: String, required: true },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  paymentMethod: { type: String, required: true, enum: PAYMENT_METHODS },
  date: { type: Date, required: true },
}, {
  timestamps: true,
  toJSON: { versionKey: false, transform: (doc, ret) => ({ ...ret, amount: toRupees(ret.amount) }) },
});
schema.index({ userId: 1, date: -1 });
export default mongoose.model('Transaction', schema);
