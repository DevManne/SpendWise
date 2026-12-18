import { Router } from 'express';
import * as analytics from '../controllers/analyticsController.js';
import * as rules from '../validators/reportValidators.js';
import { validate } from '../middleware/validationMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

export default Router()
  .use(protect)
  .get('/dashboard', rules.period, validate, analytics.dashboard)
  .get('/monthly', rules.monthly, validate, analytics.monthly)
  .get('/categories', rules.categories, validate, analytics.categories);
