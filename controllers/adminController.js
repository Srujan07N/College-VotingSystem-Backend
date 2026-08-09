import Admin from '../models/Admin.js';
import Student from '../models/Student.js';
import generateToken from '../utils/generateToken.js';
import bcrypt from 'bcryptjs';

// @desc    Register new admin
// @route   POST /api/admin/register
// @access  Public (Used for initial setup)
export const registerAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const adminExists = await Admin.findOne({ email });

    if (adminExists) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const admin = await Admin.create({
      email,
      password: hashedPassword,
    });

    if (admin) {
      res.status(201).json({
        _id: admin._id,
        email: admin.email,
        token: generateToken(admin._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid admin data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth admin & get token
// @route   POST /api/admin/login
// @access  Public
export const authAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    const admin = await Admin.findOne({ email });

    if (admin && (await bcrypt.compare(password, admin.password))) {
      res.json({
        _id: admin._id,
        email: admin.email,
        token: generateToken(admin._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new voter (student)
// @route   POST /api/admin/voters
// @access  Private/Admin
export const addVoter = async (req, res) => {
  const { voterId, fullName, email, phone, department, year, password } = req.body;

  try {
    const studentExists = await Student.findOne({ $or: [{ voterId }, { email }] });

    if (studentExists) {
      return res.status(400).json({ message: 'Student with this Voter ID or Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const student = await Student.create({
      voterId,
      fullName,
      email,
      phone,
      department,
      year,
      password: hashedPassword,
    });

    if (student) {
      res.status(201).json({ message: 'Voter added successfully', student });
    } else {
      res.status(400).json({ message: 'Invalid student data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all voters
// @route   GET /api/admin/voters
// @access  Private/Admin
export const getVoters = async (req, res) => {
  try {
    const voters = await Student.find({}).select('-password');
    res.json(voters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a voter
// @route   PUT /api/admin/voters/:id
// @access  Private/Admin
export const updateVoter = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      student.voterId = req.body.voterId || student.voterId;
      student.fullName = req.body.fullName || student.fullName;
      student.email = req.body.email || student.email;
      student.phone = req.body.phone || student.phone;
      student.department = req.body.department || student.department;
      student.year = req.body.year || student.year;

      if (req.body.password) {
        const salt = await bcrypt.genSalt(10);
        student.password = await bcrypt.hash(req.body.password, salt);
      }

      const updatedStudent = await student.save();
      res.json({ message: 'Voter updated successfully', student: updatedStudent });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a voter
// @route   DELETE /api/admin/voters/:id
// @access  Private/Admin
export const deleteVoter = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (student) {
      res.json({ message: 'Voter removed' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
