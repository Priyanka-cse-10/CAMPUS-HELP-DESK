import { Router } from 'express';
import * as c from '../controllers/complaintController.js';
import { protect, allow } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/', c.list);
router.get('/stats', c.stats);
router.post('/', allow('student'), c.create);
router.patch('/:id/status', allow('admin'), c.updateStatus);
router.delete('/:id', allow('admin'), c.remove);
export default router;
