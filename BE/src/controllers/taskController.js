const mongoose = require('mongoose');
const { Task, PRIORITY_VALUES } = require('../models/Task');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

const validateTaskPayload = ({ title, deadline, priority }, isPartial = false) => {
  const errors = [];

  if (!isPartial || title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Tên công việc không được để trống');
    } else if (title.trim().length > 200) {
      errors.push('Tên công việc không được vượt quá 200 ký tự');
    }
  }

  if (!isPartial || deadline !== undefined) {
    if (!deadline) {
      errors.push('Hạn hoàn thành không được để trống');
    } else {
      const parsedDate = new Date(deadline);
      if (Number.isNaN(parsedDate.getTime())) {
        errors.push('Hạn hoàn thành không đúng định dạng ngày giờ');
      }
    }
  }

  if (priority !== undefined && !PRIORITY_VALUES.includes(priority)) {
    errors.push('Mức độ ưu tiên phải là Low, Medium hoặc High');
  }

  return errors;
};

// GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const { filter = 'all', priority, search, sort = 'newest' } = req.query;
    const query = {};
    const now = new Date();

    switch (filter) {
      case 'completed':
        query.isCompleted = true;
        break;
      case 'incomplete':
        query.isCompleted = false;
        break;
      case 'high':
        query.priority = 'High';
        break;
      case 'overdue':
        query.isCompleted = false;
        query.deadline = { $lt: now };
        break;
      case 'all':
      default:
        break;
    }

    if (priority && PRIORITY_VALUES.includes(priority)) {
      query.priority = priority;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ title: regex }, { description: regex }];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'deadline_asc') sortOption = { deadline: 1 };
    else if (sort === 'deadline_desc') sortOption = { deadline: -1 };
    else if (sort === 'oldest') sortOption = { createdAt: 1 };

    let tasks = await Task.find(query).sort(sortOption);

    if (sort === 'priority') {
      tasks = tasks.sort((a, b) => {
        const diff = (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
        if (diff !== 0) return diff;
        return new Date(a.deadline) - new Date(b.deadline);
      });
    }

    res.json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/stats
const getTaskStats = async (req, res, next) => {
  try {
    const now = new Date();

    const [total, completed, incomplete, overdue, highPriority] = await Promise.all([
      Task.countDocuments({}),
      Task.countDocuments({ isCompleted: true }),
      Task.countDocuments({ isCompleted: false }),
      Task.countDocuments({ isCompleted: false, deadline: { $lt: now } }),
      Task.countDocuments({ priority: 'High' }),
    ]);

    res.json({
      success: true,
      data: {
        total,
        completed,
        incomplete,
        overdue,
        highPriority,
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã công việc (id) không hợp lệ',
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy công việc',
      });
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description = '', deadline, priority = 'Medium', isCompleted = false } =
      req.body;

    const errors = validateTaskPayload({ title, deadline, priority }, false);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      deadline: new Date(deadline),
      priority,
      isCompleted: Boolean(isCompleted),
    });

    res.status(201).json({
      success: true,
      message: 'Thêm công việc thành công',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã công việc (id) không hợp lệ',
      });
    }

    const { title, description, deadline, priority, isCompleted } = req.body;
    const errors = validateTaskPayload({ title, deadline, priority }, true);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
        errors,
      });
    }

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (description !== undefined) {
      updates.description = typeof description === 'string' ? description.trim() : '';
    }
    if (deadline !== undefined) updates.deadline = new Date(deadline);
    if (priority !== undefined) updates.priority = priority;
    if (isCompleted !== undefined) updates.isCompleted = Boolean(isCompleted);

    const updatedTask = await Task.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy công việc để cập nhật',
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật công việc thành công',
      data: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/tasks/:id/toggle
const toggleTaskCompletion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã công việc (id) không hợp lệ',
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy công việc',
      });
    }

    if (typeof req.body?.isCompleted === 'boolean') {
      task.isCompleted = req.body.isCompleted;
    } else {
      task.isCompleted = !task.isCompleted;
    }

    await task.save();

    res.json({
      success: true,
      message: task.isCompleted
        ? 'Đã đánh dấu hoàn thành công việc'
        : 'Đã chuyển công việc sang chưa hoàn thành',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Mã công việc (id) không hợp lệ',
      });
    }

    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy công việc để xóa',
      });
    }

    res.json({
      success: true,
      message: 'Xóa công việc thành công',
      data: { id: deletedTask._id },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  toggleTaskCompletion,
  deleteTask,
};
