import mongoose from 'mongoose';

const voteSchema = mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Student',
    },
    election: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Election',
    },
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Candidate',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate voting by creating a compound index on student and election
voteSchema.index({ student: 1, election: 1 }, { unique: true });

const Vote = mongoose.model('Vote', voteSchema);

export default Vote;
