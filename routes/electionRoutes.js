import express from 'express';
import {
  createElection,
  getElections,
  updateElectionStatus,
  updateElection,
  deleteElection,
  getElectionResult,
  createRunoffElection,
} from '../controllers/electionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.route('/').post(protect, admin, createElection).get(getElections);
router.route('/:id').put(protect, admin, updateElection).delete(protect, admin, deleteElection);
router.route('/:id/status').put(protect, admin, updateElectionStatus);
router.route('/:id/result').get(protect, getElectionResult);
router.route('/:id/runoff').post(protect, admin, createRunoffElection);

export default router;
