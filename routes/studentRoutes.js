import express from 'express';
import {
  authStudent,
  getStudentProfile,
  updateStudentProfile,
  updateStudentPassword,
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/login', authStudent);
router.route('/profile').get(protect, getStudentProfile).put(protect, updateStudentProfile);
router.put('/password', protect, updateStudentPassword);

export default router;
