// Creates the admin account. Public sign-up can only create students.
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './db.js';
import User from '../models/User.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in server/.env');
  process.exit(1);
}
await connectDB();
const email = ADMIN_EMAIL.toLowerCase();
if (await User.findOne({ email })) console.log('That email already exists. Nothing changed.');
else {
  await User.create({ name: 'Admin', email, password: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' });
  console.log('Admin created');
}
await mongoose.disconnect();
