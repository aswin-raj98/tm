import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      default: null,
    },
    taskType: {
      type: String,
      enum: ['personal', 'assignment'],
      default: 'personal',
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'submitted', 'completed', 'reviewed'],
      default: 'pending',
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    isComplete: { type: Boolean, default: false },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: { type: Date, default: null },
    visibleFrom: { type: Date, default: null },
    category: { type: String, default: 'general', trim: true },
    aiSummary: { type: String, default: '' },
    submissionText: { type: String, default: '', trim: true },
    submissionFiles: [
      {
        url: { type: String, required: true },
        filename: { type: String, required: true },
        mimeType: { type: String, required: true },
        size: { type: Number, required: true },
      },
    ],
    feedback: { type: String, default: '', trim: true },
    grade: { type: Number, default: null },
    submittedAt: { type: Date, default: null },
    reviewedAt: { type: Date, default: null },
    releaseNotifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const Task = mongoose.model('Task', TaskSchema);

export default Task;
