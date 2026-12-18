import { Router } from 'express';
import * as tx from '../controllers/transactionController.js';
import * as rules from '../validators/transactionValidators.js';
import { validate } from '../middleware/validationMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

export default Router()
  .use(protect)
  .post('/', rules.write, validate, tx.create)
  .get('/', rules.list, validate, tx.list)
  .get('/:id', rules.id, validate, tx.get)
  .put('/:id', rules.id, rules.write, validate, tx.update)
  .delete('/:id', rules.id, validate, tx.remove);
