import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, rollNumber: u.rollNumber });
const session = (u) => ({ user: publicUser(u), token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }) });
const text = (v) => (typeof v === 'string' ? v.trim() : '');

export async function register(req, res) {
  const body = req.body || {};
  const name = text(body.name), email = text(body.email).toLowerCase(), rollNumber = text(body.rollNumber);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!name || !email || !rollNumber) return res.status(400).json({ message: 'Name, email and roll number are required' });
  if (password.length < 8 || password.length > 72) return res.status(400).json({ message: 'Password must be 8 to 72 characters' });
  // role is never read from the request, so nobody can sign up as admin
  const user = await User.create({ name, email, rollNumber, password: await bcrypt.hash(password, 12) });
  res.status(201).json(session(user));
}
export async function login(req, res) {
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Wrong email or password' });
  res.json(session(user));
}
export const me = (req, res) => res.json({ user: publicUser(req.user) });
