import DailyGoal from '../models/DailyGoal.js';
import Task from '../models/Task.js';
import { generateDailyPlan, generateSmartSummary } from '../services/aiService.js';

export const summarizeTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.taskId,
      owner: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }

    const summary = await generateSmartSummary({
      priority: task.priority,
      taskDescription: task.description,
      taskTitle: task.title,
    });

    task.aiSummary = summary;
    await task.save();

    res.status(200).json({
      message: 'AI summary generated successfully.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

export const createDailyPlan = async (req, res, next) => {
  try {
    const focus = req.body.focus?.trim() || 'Make steady progress on top priorities';
    const tasks = await Task.find({ owner: req.user._id }).sort({
      isComplete: 1,
      priority: -1,
      dueDate: 1,
    });

    const plan = await generateDailyPlan({ focus, tasks });
    const suggestedTaskIds = tasks
      .filter((task) => !task.isComplete)
      .slice(0, 3)
      .map((task) => task._id);

    const date = new Date().toISOString().slice(0, 10);

    const dailyGoal = await DailyGoal.findOneAndUpdate(
      { owner: req.user._id, date },
      {
        owner: req.user._id,
        date,
        focus,
        notes: plan,
        suggestedTaskIds,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Daily plan ready.',
      dailyGoal,
      plan,
    });
  } catch (error) {
    next(error);
  }
};
