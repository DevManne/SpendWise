import { body } from 'express-validator';
const name = body('name').isString().bail().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters');
const email = body('email').isString().bail().trim().isEmail().withMessage('Enter a valid email').toLowerCase();
const newPassword = (field) => body(field).isString().bail().isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters');
const given = (field) => body(field).isString().bail().notEmpty().withMessage('Password is required');
export const register = [name, email, newPassword('password')];
export const login = [email, given('password')];
export const profile = [name, email];
export const changePassword = [given('currentPassword'), newPassword('newPassword')];
