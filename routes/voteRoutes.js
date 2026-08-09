import express from 'express';
import { castVote, checkVoteStatus } from '../controllers/voteController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, castVote);
router.route('/status/:electionId').get(protect, checkVoteStatus);

export default router;
