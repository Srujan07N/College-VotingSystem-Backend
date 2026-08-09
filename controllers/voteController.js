import Vote from '../models/Vote.js';
import Student from '../models/Student.js';
import Election from '../models/Election.js';
import Candidate from '../models/Candidate.js';

// @desc    Cast a vote
// @route   POST /api/votes
// @access  Private/Student
export const castVote = async (req, res) => {
  const { electionId, candidateId } = req.body;
  const studentId = req.user._id;

  try {
    // Validate Election
    const election = await Election.findById(electionId);
    if (!election || election.status !== 'Active') {
      return res.status(400).json({ message: 'Election is not active or not found' });
    }

    // Validate Candidate
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    // Check if already voted
    const existingVote = await Vote.findOne({ student: studentId, election: electionId });
    if (existingVote) {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }

    // Save Vote
    await Vote.create({
      student: studentId,
      election: electionId,
      candidate: candidateId,
    });

    // Update Student status
    const student = await Student.findById(studentId);
    student.votingStatus = 'Vote Successfully Submitted';
    await student.save();

    res.status(201).json({ message: 'Vote successfully submitted', time: new Date() });
  } catch (error) {
    // If compound index constraint fails, it means they already voted
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already voted in this election' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check voting status
// @route   GET /api/votes/status/:electionId
// @access  Private/Student
export const checkVoteStatus = async (req, res) => {
  const studentId = req.user._id;
  const { electionId } = req.params;

  try {
    const existingVote = await Vote.findOne({ student: studentId, election: electionId });
    if (existingVote) {
      res.json({ status: 'Vote Successfully Submitted', time: existingVote.createdAt });
    } else {
      res.json({ status: 'Not Voted' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
