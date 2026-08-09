import mongoose from 'mongoose';

const studentSchema = mongoose.Schema(
  {
    voterId: {
      type: String,
      required: true,
      unique: true,
      match: [/^[A-Za-z0-9]{9}$/, 'Voter ID must be exactly 9 alphanumeric characters'],
    },
    fullName: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    phone: {
      type: String,
      required: true,
      match: [/^\d{10}$/, 'Phone number must be exactly 10 digits'],
    },
    department: {
      type: String,
      required: true,
    },
    year: {
      type: String,
      required: true,
      enum: ['1st', '2nd', '3rd', '4th', '5th'],
    },
    password: {
      type: String,
      required: true,
    },
    votingStatus: {
      type: String,
      enum: ['Not Voted', 'Vote Successfully Submitted'],
      default: 'Not Voted',
    },
  },
  {
    timestamps: true,
  }
);

const Student = mongoose.model('Student', studentSchema);

export default Student;
