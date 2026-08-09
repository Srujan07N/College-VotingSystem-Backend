import Student from '../models/Student.js';
import generateToken from '../utils/generateToken.js';
import bcrypt from 'bcryptjs';

// @desc    Auth student & get token
// @route   POST /api/students/login
// @access  Public
export const authStudent = async (req, res) => {
  const { voterId, password } = req.body;

  try {
    const student = await Student.findOne({ voterId });

    if (student && (await bcrypt.compare(password, student.password))) {
      res.json({
        _id: student._id,
        voterId: student.voterId,
        fullName: student.fullName,
        email: student.email,
        token: generateToken(student._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid Voter ID or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student profile
// @route   GET /api/students/profile
// @access  Private/Student
export const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id).select('-password');
    if (student) {
      res.json(student);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student profile (Email, Phone)
// @route   PUT /api/students/profile
// @access  Private/Student
export const updateStudentProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);

    if (student) {
      student.email = req.body.email || student.email;
      student.phone = req.body.phone || student.phone;

      const updatedStudent = await student.save();

      res.json({
        _id: updatedStudent._id,
        voterId: updatedStudent.voterId,
        fullName: updatedStudent.fullName,
        email: updatedStudent.email,
        phone: updatedStudent.phone,
      });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update student password
// @route   PUT /api/students/password
// @access  Private/Student
export const updateStudentPassword = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id);

    if (student) {
      if (req.body.password) {
        const salt = await bcrypt.genSalt(10);
        student.password = await bcrypt.hash(req.body.password, salt);
      }

      await student.save();
      res.json({ message: 'Password updated successfully' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
