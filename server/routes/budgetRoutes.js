import { Router } from 'express';
import * as budget from '../controllers/budgetController.js';
import * as rules from '../validators/reportValidators.js';
import { id } from '../validators/transactionValidators.js';
import { validate } from '../middleware/validationMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

export default Router()
  .use(protect)
  .post('/', rules.budget, validate, budget.create)
  .get('/', rules.period, validate, budget.list)
  .put('/:id', id, rules.budget, validate, budget.update)
  .delete('/:id', id, validate, budget.remove);
