import mongoose from 'mongoose';
export const CATEGORIES = ['Academic', 'Hostel', 'Library', 'IT & Wi-Fi', 'Transport', 'Infrastructure', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'In Progress', 'Resolved'];

const schema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, minlength: 5, maxlength: 100 },
  description: { type: String, required: [true, 'Description is required'], trim: true, minlength: 10, maxlength: 2000 },
  category: { type: String, required: true, enum: CATEGORIES },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  status: { type: String, enum: STATUSES, default: 'Pending' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  history: [{ _id: false, status: String, at: { type: Date, default: Date.now } }],
}, { timestamps: true });
export default mongoose.model('Complaint', schema);
