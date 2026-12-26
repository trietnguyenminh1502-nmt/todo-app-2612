const mongoose = require('mongoose');

const PRIORITY_VALUES = ['Low', 'Medium', 'High'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên công việc không được để trống'],
      trim: true,
      maxlength: [200, 'Tên công việc không được vượt quá 200 ký tự'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Nội dung công việc không được vượt quá 2000 ký tự'],
    },
    deadline: {
      type: Date,
      required: [true, 'Hạn hoàn thành không được để trống'],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITY_VALUES,
        message: 'Mức độ ưu tiên phải là Low, Medium hoặc High',
      },
      default: 'Medium',
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

taskSchema.virtual('isOverdue').get(function () {
  if (!this.deadline || this.isCompleted) {
    return false;
  }
  return new Date(this.deadline).getTime() < Date.now();
});

taskSchema.index({ isCompleted: 1, deadline: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = { Task, PRIORITY_VALUES };
