import Complaint, { CATEGORIES, PRIORITIES, STATUSES } from '../models/Complaint.js';

// Students only ever see their own records
const scope = (user) => (user.role === 'admin' ? {} : { student: user._id });

export async function create(req, res) {
  const { title, description, category, priority } = req.body || {};
  const item = await Complaint.create({ title, description, category, priority, student: req.user._id, history: [{ status: 'Pending' }] });
  res.status(201).json(item);
}
export async function list(req, res) {
  const filter = scope(req.user);
  for (const [key, allowed] of Object.entries({ category: CATEGORIES, priority: PRIORITIES, status: STATUSES }))
    if (allowed.includes(req.query[key])) filter[key] = req.query[key];
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const safe = req.query.search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ title: new RegExp(safe, 'i') }, { description: new RegExp(safe, 'i') }];
  }
  res.json(await Complaint.find(filter).populate('student', 'name rollNumber').sort('-createdAt'));
}
export async function stats(req, res) {
  const group = (field) => Complaint.aggregate([{ $match: scope(req.user) }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const [s, c, p] = await Promise.all([group('status'), group('category'), group('priority')]);
  const fill = (names, rows) => names.map(name => ({ name, count: rows.find(r => r._id === name)?.count || 0 }));
  res.json({ total: s.reduce((n, r) => n + r.count, 0), status: fill(STATUSES, s), category: fill(CATEGORIES, c), priority: fill(PRIORITIES, p) });
}
export async function updateStatus(req, res) {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const item = await Complaint.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Complaint not found' });
  if (item.status !== status) {
    item.status = status;
    item.history.push({ status });
    await item.save();
  }
  res.json(item);
}
export async function remove(req, res) {
  if (!(await Complaint.findByIdAndDelete(req.params.id))) return res.status(404).json({ message: 'Complaint not found' });
  res.json({ message: 'Complaint deleted' });
}
