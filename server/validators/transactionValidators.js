import { body, param, query } from 'express-validator';
import { CATEGORIES, PAYMENT_METHODS } from '../utils/constants.js';

const day = { format: 'YYYY-MM-DD', strictMode: true, delimiters: ['-'] };
const text = (chain) => chain.isString().bail().trim();

export const id = param('id').isMongoId().withMessage('Invalid id');
export const write = [
  text(body('title')).isLength({ min: 1, max: 100 }).withMessage('Title is required (100 characters at most)'),
  body('amount').custom((v) => /^\d{1,9}(\.\d{1,2})?$/.test(String(v)) && Number(v) > 0).withMessage('Amount must be positive with up to 2 decimals'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').custom((v, { req }) => Boolean(CATEGORIES[req.body.type]?.includes(v))).withMessage('Category does not match the type'),
  body('paymentMethod').isIn(PAYMENT_METHODS).withMessage('Choose a payment method'),
  body('date').isString().bail().isDate(day).withMessage('Date must be YYYY-MM-DD'),
  text(body('description').optional()).isLength({ max: 500 }).withMessage('Description is too long'),
];
export const list = [
  text(query('search').optional()).isLength({ max: 100 }),
  text(query('category').optional()),
  query('type').optional().isString().bail().isIn(['income', 'expense']),
  query('from').optional().isString().bail().isDate(day),
  query('to').optional().isString().bail().isDate(day),
  query('sort').optional().isString().bail().isIn(['date', '-date', 'amount', '-amount']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
];
