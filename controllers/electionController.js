import Election from '../models/Election.js';
import Vote from '../models/Vote.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';

// @desc    Create an election
// @route   POST /api/elections
// @access  Private/Admin
export const createElection = async (req, res) => {
  const { electionName, position, startDate, endDate, status } = req.body;

  try {
    const election = await Election.create({
      electionName,
      position,
      startDate,
      endDate,
      status: status || 'Active',
    });

    res.status(201).json(election);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all elections
// @route   GET /api/elections
// @access  Public or Private
export const getElections = async (req, res) => {
  try {
    const elections = await Election.find({});
    res.json(elections);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update election status
// @route   PUT /api/elections/:id/status
// @access  Private/Admin
export const updateElectionStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const election = await Election.findById(req.params.id);

    if (election) {
      election.status = status;
      const updatedElection = await election.save();
      res.json(updatedElection);
    } else {
      res.status(404).json({ message: 'Election not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update election details
// @route   PUT /api/elections/:id
// @access  Private/Admin
export const updateElection = async (req, res) => {
  const { electionName, position, startDate, endDate, status } = req.body;

  try {
    const election = await Election.findById(req.params.id);

    if (election) {
      election.electionName = electionName || election.electionName;
      election.position = position || election.position;
      election.startDate = startDate || election.startDate;
      election.endDate = endDate || election.endDate;
      election.status = status || election.status;

      const updatedElection = await election.save();
      res.json(updatedElection);
    } else {
      res.status(404).json({ message: 'Election not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete an election
// @route   DELETE /api/elections/:id
// @access  Private/Admin
export const deleteElection = async (req, res) => {
  try {
    const election = await Election.findById(req.params.id);

    if (election) {
      await Election.deleteOne({ _id: election._id });
      await Vote.deleteMany({ election: election._id });
      res.json({ message: 'Election removed' });
    } else {
      res.status(404).json({ message: 'Election not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get election results
// @route   GET /api/elections/:id/result
// @access  Private
export const getElectionResult = async (req, res) => {
  try {
    const electionId = req.params.id;

    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    if (election.status !== 'Completed' && req.user.role !== 'admin') {
      return res.status(400).json({ message: 'Results are not available until the election is completed' });
    }

    // Aggregate votes per candidate for this election
    const results = await Vote.aggregate([
      { $match: { election: election._id } },
      { $group: { _id: '$candidate', totalVotes: { $sum: 1 } } },
      { $lookup: { from: 'candidates', localField: '_id', foreignField: '_id', as: 'candidateInfo' } },
      { $unwind: '$candidateInfo' },
      { $project: { _id: 0, candidateId: '$candidateInfo.candidateId', name: '$candidateInfo.candidateName', totalVotes: 1 } },
      { $sort: { totalVotes: -1 } }
    ]);

    res.json({ electionName: election.electionName, results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get general stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getStats = async (req, res) => {
  try {
    const totalElections = await Election.countDocuments();
    const activeElections = await Election.countDocuments({ status: 'Active' });
    const totalCandidates = await Candidate.countDocuments();
    const totalVoters = await Student.countDocuments();

    res.json({
      totalElections,
      activeElections,
      totalCandidates,
      totalVoters
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a runoff election for tied candidates
// @route   POST /api/elections/:id/runoff
// @access  Private/Admin
export const createRunoffElection = async (req, res) => {
  try {
    const originalElection = await Election.findById(req.params.id);
    if (!originalElection) {
      return res.status(404).json({ message: 'Original election not found' });
    }

    if (originalElection.status !== 'Completed') {
      return res.status(400).json({ message: 'Can only create a runoff for a completed election' });
    }

    // Check if runoff already exists
    const existingRunoff = await Election.findOne({ electionName: `${originalElection.electionName} - Runoff` });
    if (existingRunoff) {
      return res.status(400).json({ message: 'A runoff election has already been created for this election.' });
    }

    // Get results
    const results = await Vote.aggregate([
      { $match: { election: originalElection._id } },
      { $group: { _id: '$candidate', totalVotes: { $sum: 1 } } },
      { $lookup: { from: 'candidates', localField: '_id', foreignField: '_id', as: 'candidateInfo' } },
      { $unwind: '$candidateInfo' },
      { $project: { _id: 0, candidateObj: '$candidateInfo', totalVotes: 1 } },
      { $sort: { totalVotes: -1 } }
    ]);

    if (results.length < 2) {
      return res.status(400).json({ message: 'Not enough candidates for a runoff' });
    }

    // Check for a tie
    const maxVotes = results[0].totalVotes;
    if (maxVotes === 0 || results[1].totalVotes !== maxVotes) {
      return res.status(400).json({ message: 'No tie detected for first place' });
    }

    // Get tied candidates
    const tiedCandidates = results.filter(r => r.totalVotes === maxVotes).map(r => r.candidateObj);

    // Create new Election
    const runoffPosition = `${originalElection.position} (Runoff)`;
    const runoffElection = await Election.create({
      electionName: `${originalElection.electionName} - Runoff`,
      position: runoffPosition,
      startDate: new Date(),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default: 1 week later
      status: 'Upcoming',
    });

    // Duplicate tied candidates
    for (const candidate of tiedCandidates) {
      await Candidate.create({
        candidateId: `${candidate.candidateId}-R-${Date.now()}`, // Added timestamp to ensure uniqueness if multiple runoffs occur
        candidateName: candidate.candidateName,
        position: runoffPosition,
        department: candidate.department,
        manifesto: candidate.manifesto,
        photo: candidate.photo,
      });
    }

    res.status(201).json({ message: 'Runoff election created successfully', runoffElection });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
