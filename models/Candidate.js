import mongoose from 'mongoose';

const candidateSchema = mongoose.Schema(
  {
    candidateId: {
      type: String,
      required: true,
      unique: true,
    },
    candidateName: {
      type: String,
      required: true,
    },
    position: {
      type: String,
      required: true,
    },
    department: {
      type: String,
      required: true,
    },
    manifesto: {
      type: String,
      required: true,
    },
    photo: {
      type: String,
      required: true, // Stores the path to the photo
    },
  },
  {
    timestamps: true,
  }
);

const Candidate = mongoose.model('Candidate', candidateSchema);

export default Candidate;
