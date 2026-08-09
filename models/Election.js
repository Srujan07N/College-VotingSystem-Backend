import mongoose from 'mongoose';

const electionSchema = mongoose.Schema(
  {
    electionName: {
      type: String,
      required: true,
    },
    position: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Active', 'Completed'],
      default: 'Upcoming',
    },
  },
  {
    timestamps: true,
  }
);

const Election = mongoose.model('Election', electionSchema);

export default Election;
