import { body, query } from 'express-validator';
import { CATEGORIES } from '../utils/constants.js';
const day = { format: 'YYYY-MM-DD', strictMode: true, delimiters: ['-'] };

export const budget = [
  body('category').isIn(['Overall', ...CATEGORIES.expense]).withMessage('Choose an expense category or Overall'),
  body('amount').custom((v) => /^\d{1,9}(\.\d{1,2})?$/.test(String(v)) && Number(v) > 0).withMessage('Amount must be positive with up to 2 decimals'),
  body('month').isInt({ min: 1, max: 12 }).toInt().withMessage('Month must be 1 to 12'),
  body('year').isInt({ min: 2000, max: 2100 }).toInt().withMessage('Enter a valid year'),
];
export const period = [
  query('month').optional().isInt({ min: 1, max: 12 }).toInt(),
  query('year').optional().isInt({ min: 2000, max: 2100 }).toInt(),
];
export const monthly = [...period, query('months').optional().isInt({ min: 1, max: 24 }).toInt()];
export const categories = [
  query('type').optional().isString().bail().isIn(['income', 'expense']),
  query('from').optional().isString().bail().isDate(day),
  query('to').optional().isString().bail().isDate(day),
];
