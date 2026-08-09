import Candidate from '../models/Candidate.js';

// @desc    Register a new candidate
// @route   POST /api/candidates
// @access  Private/Admin
export const registerCandidate = async (req, res) => {
  const { candidateId, candidateName, position, department, manifesto } = req.body;
  const photo = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    if (!photo) {
      return res.status(400).json({ message: 'Photo is required' });
    }

    const candidateExists = await Candidate.findOne({ candidateId });
    if (candidateExists) {
      return res.status(400).json({ message: 'Candidate already exists' });
    }

    const candidate = await Candidate.create({
      candidateId,
      candidateName,
      position,
      department,
      manifesto,
      photo,
    });

    res.status(201).json({ message: 'Candidate registered successfully', candidate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all candidates
// @route   GET /api/candidates
// @access  Public or Private
export const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find({});
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a candidate
// @route   PUT /api/candidates/:id
// @access  Private/Admin
export const updateCandidate = async (req, res) => {
  const { candidateId, candidateName, position, department, manifesto } = req.body;
  const photo = req.file ? `/uploads/${req.file.filename}` : undefined;

  try {
    const candidate = await Candidate.findById(req.params.id);

    if (candidate) {
      candidate.candidateId = candidateId || candidate.candidateId;
      candidate.candidateName = candidateName || candidate.candidateName;
      candidate.position = position || candidate.position;
      candidate.department = department || candidate.department;
      candidate.manifesto = manifesto || candidate.manifesto;
      if (photo) {
        candidate.photo = photo;
      }

      const updatedCandidate = await candidate.save();
      res.json({ message: 'Candidate updated successfully', candidate: updatedCandidate });
    } else {
      res.status(404).json({ message: 'Candidate not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a candidate
// @route   DELETE /api/candidates/:id
// @access  Private/Admin
export const deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);

    if (candidate) {
      await candidate.deleteOne();
      res.json({ message: 'Candidate removed' });
    } else {
      res.status(404).json({ message: 'Candidate not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
