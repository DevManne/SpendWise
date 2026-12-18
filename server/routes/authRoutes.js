import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import * as rules from '../validators/authValidators.js';
import { validate } from '../middleware/validationMiddleware.js';
import { protect } from '../middleware/authMiddleware.js';

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { success: false, message: 'Too many attempts. Try again later.' } });

export default Router()
  .post('/register', limiter, rules.register, validate, auth.register)
  .post('/login', limiter, rules.login, validate, auth.login)
  .post('/logout', auth.logout)
  .get('/me', protect, auth.me)
  .put('/profile', protect, rules.profile, validate, auth.updateProfile)
  .put('/change-password', limiter, protect, rules.changePassword, validate, auth.changePassword);
