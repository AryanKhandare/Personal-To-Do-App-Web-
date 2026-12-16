const mongoose = require('mongoose');

const PRIORITY_VALUES = ['low', 'medium', 'high'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
      maxlength: [160, 'Task title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
    },
    dueAt: {
      type: Date,
      required: [true, 'Due date and time are required'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task owner is required'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ userId: 1, dueAt: 1 });
taskSchema.index({ userId: 1, completed: 1, dueAt: 1 });

module.exports = mongoose.model('Task', taskSchema);
module.exports.PRIORITY_VALUES = PRIORITY_VALUES;
