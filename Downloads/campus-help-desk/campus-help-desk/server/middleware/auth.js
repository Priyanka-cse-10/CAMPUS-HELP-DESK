import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  let id;
  try { ({ id } = jwt.verify(token, process.env.JWT_SECRET)); }
  catch { return res.status(401).json({ message: 'Please log in again' }); }
  req.user = await User.findById(id);
  if (!req.user) return res.status(401).json({ message: 'Please log in again' });
  next();
}
export const allow = (role) => (req, res, next) =>
  req.user.role === role ? next() : res.status(403).json({ message: 'You do not have access to this action' });
