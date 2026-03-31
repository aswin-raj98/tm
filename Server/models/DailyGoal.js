import mongoose from 'mongoose';

const DailyGoalSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
    },
    focus: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    suggestedTaskIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Task',
      },
    ],
  },
  { timestamps: true }
);

DailyGoalSchema.index({ owner: 1, date: 1 }, { unique: true });

const DailyGoal = mongoose.model('DailyGoal', DailyGoalSchema);

export default DailyGoal;
