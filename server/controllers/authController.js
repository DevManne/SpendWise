import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { httpError } from '../utils/httpError.js';

const cookieOptions = () => ({ httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

function sendSession(res, user, status = 200) {
  const token = jwt.sign({ sub: user.id, v: user.tokenVersion }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.cookie('token', token, { ...cookieOptions(), maxAge: 86_400_000 });
  res.status(status).json({ success: true, data: publicUser(user) });
}

export async function register(req, res) {
  const { name, email, password } = req.data;
  if (await User.exists({ email })) throw httpError(409, 'That email is already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
  sendSession(res, user, 201);
}
export async function login(req, res) {
  const user = await User.findOne({ email: req.data.email }).select('+password');
  if (!user || !(await bcrypt.compare(req.data.password, user.password))) throw httpError(401, 'Wrong email or password');
  sendSession(res, user);
}
export function logout(req, res) {
  res.clearCookie('token', cookieOptions()).json({ success: true });
}
export const me = (req, res) => res.json({ success: true, data: publicUser(req.user) });
export async function updateProfile(req, res) {
  req.user.set({ name: req.data.name, email: req.data.email });
  await req.user.save();
  res.json({ success: true, data: publicUser(req.user) });
}
export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await bcrypt.compare(req.data.currentPassword, user.password))) throw httpError(400, 'Current password is wrong');
  user.password = await bcrypt.hash(req.data.newPassword, 12);
  user.tokenVersion += 1;
  await user.save();
  sendSession(res, user);
}
