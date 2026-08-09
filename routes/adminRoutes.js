import express from 'express';
import {
  registerAdmin,
  authAdmin,
  addVoter,
  getVoters,
  updateVoter,
  deleteVoter
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin as adminCheck } from '../middleware/adminMiddleware.js';
import { getStats } from '../controllers/electionController.js';

const router = express.Router();

router.post('/register', registerAdmin);
router.post('/login', authAdmin);
router.route('/voters').post(protect, adminCheck, addVoter).get(protect, adminCheck, getVoters);
router.route('/voters/:id').put(protect, adminCheck, updateVoter).delete(protect, adminCheck, deleteVoter);
router.get('/stats', protect, adminCheck, getStats);

export default router;
