import Task from '../models/Task.js';
import { normalizeTaskPayload } from '../utils/validation.js';

export const createTask = async (req, res, next) => {
  try {
    const payload = normalizeTaskPayload(
      req.body,
      req.user.preferences.defaultPriority
    );

    const task = await Task.create({
      ...payload,
      owner: req.user._id,
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const filters = { owner: req.user._id };

    if (req.query.status === 'open') {
      filters.isComplete = false;
    }

    if (req.query.status === 'completed') {
      filters.isComplete = true;
    }

    if (req.query.priority) {
      filters.priority = req.query.priority;
    }

    if (req.query.category) {
      filters.category = req.query.category;
    }

    if (req.query.search) {
      filters.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filters).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const existingTask = await Task.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const payload = {
      ...existingTask.toObject(),
      ...req.body,
    };
    const nextTaskData = normalizeTaskPayload(
      payload,
      req.user.preferences.defaultPriority
    );

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      nextTaskData,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};
