import { Router } from 'express';
import { getHealth } from '../controllers/healthController.js';
export default Router().get('/', getHealth);
