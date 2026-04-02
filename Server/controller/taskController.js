import Task from '../models/Task.js';
import {
  resolveAssignmentTargets,
  resolveBulkAssignmentTargets,
} from './taskAccess.js';
import { createNotifications } from '../services/notificationService.js';
import { normalizeTaskPayload } from '../utils/validation.js';

const populateTask = (query) =>
  query
    .populate('assignedTo', 'name email role')
    .populate('createdBy', 'name email role')
    .populate('classroom', 'name subject section inviteCode');

const getTaskAccessFilter = (user, taskId) => ({
  _id: taskId,
  $or:
    user.role === 'teacher'
      ? [{ createdBy: user._id }, { owner: user._id }]
      : [
          {
            assignedTo: user._id,
            $or: [{ visibleFrom: null }, { visibleFrom: { $lte: new Date() } }],
          },
        ],
});

export const createTask = async (req, res, next) => {
  try {
    const payload = normalizeTaskPayload(
      req.body,
      req.user.preferences.defaultPriority
    );
    const bulkTargets = await resolveBulkAssignmentTargets({
      payload: req.body,
      user: req.user,
    });

    if (bulkTargets) {
      const createdTasks = await Task.insertMany(
        bulkTargets.studentIds.map((studentId) => ({
          ...payload,
          assignedTo: studentId,
          classroom: bulkTargets.classroomId,
          createdBy: req.user._id,
          owner: studentId,
        }))
      );

      const populatedTasks = await populateTask(
        Task.find({ _id: { $in: createdTasks.map((task) => task._id) } })
      ).sort({ createdAt: -1 });

      res.status(201).json({
        mode: 'bulk',
        tasks: populatedTasks,
        message: `Assigned task to ${populatedTasks.length} students.`,
      });

      if (!payload.visibleFrom || new Date(payload.visibleFrom) <= new Date()) {
        await createNotifications(
          populatedTasks.map((task) => ({
            user: task.assignedTo._id,
            type: 'assignment_assigned',
            title: 'New assignment assigned',
            message: `${task.title} was assigned in ${task.classroom?.name || 'your classroom'}.`,
            classroom: task.classroom?._id || null,
            task: task._id,
          }))
        );
      }
      return;
    }

    const assignmentData = await resolveAssignmentTargets({
      payload: req.body,
      user: req.user,
    });

    const task = await Task.create({
      ...payload,
      ...assignmentData,
    });

    const populatedTask = await populateTask(Task.findById(task._id));

    res.status(201).json({
      mode: 'single',
      task: populatedTask,
    });

    if (
      populatedTask.taskType === 'assignment' &&
      (!payload.visibleFrom || new Date(payload.visibleFrom) <= new Date())
    ) {
      await createNotifications([
        {
          user: populatedTask.assignedTo._id,
          type: 'assignment_assigned',
          title: 'New assignment assigned',
          message: `${populatedTask.title} was assigned in ${populatedTask.classroom?.name || 'your classroom'}.`,
          classroom: populatedTask.classroom?._id || null,
          task: populatedTask._id,
        },
      ]);
    }
  } catch (error) {
    next(error);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const accessFilter =
      req.user.role === 'teacher'
        ? {
            $or: [{ createdBy: req.user._id }, { owner: req.user._id }],
          }
        : {
            assignedTo: req.user._id,
            $or: [{ visibleFrom: null }, { visibleFrom: { $lte: new Date() } }],
          };
    const filters = [];

    filters.push(accessFilter);

    if (req.query.view === 'personal') {
      filters.push({ taskType: 'personal' });
    }

    if (req.query.view === 'assigned' && req.user.role === 'student') {
      filters.push({ taskType: 'assignment' });
    }

    if (req.query.view === 'created' && req.user.role === 'teacher') {
      filters.length = 0;
      filters.push({ createdBy: req.user._id });
    }

    if (req.query.status === 'open') {
      filters.push({ isComplete: false });
    }

    if (req.query.status === 'completed') {
      filters.push({ isComplete: true });
    }

    if (req.query.priority) {
      filters.push({ priority: req.query.priority });
    }

    if (req.query.category) {
      filters.push({ category: req.query.category });
    }

    if (req.query.classroom) {
      filters.push({ classroom: req.query.classroom });
    }

    if (req.query.taskType) {
      filters.push({ taskType: req.query.taskType });
    }

    if (req.query.search) {
      filters.push({
        $or: [
          { title: { $regex: req.query.search, $options: 'i' } },
          { description: { $regex: req.query.search, $options: 'i' } },
        ],
      });
    }

    const tasks = await populateTask(Task.find({ $and: filters })).sort({
      createdAt: -1,
    });
    res.status(200).json(tasks);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const task = await populateTask(
      Task.findOne(getTaskAccessFilter(req.user, req.params.id))
    );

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
    const existingTask = await Task.findOne(getTaskAccessFilter(req.user, req.params.id));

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
    const assignmentData = await resolveAssignmentTargets({
      payload,
      user: req.user,
    });

    if (req.user.role === 'student' && existingTask.taskType === 'assignment') {
      nextTaskData.taskType = existingTask.taskType;
      nextTaskData.classroom = existingTask.classroom;
      nextTaskData.assignedTo = existingTask.assignedTo;
      nextTaskData.createdBy = existingTask.createdBy;
      nextTaskData.owner = existingTask.owner;
    }

    const task = await populateTask(
      Task.findOneAndUpdate(
      { _id: req.params.id },
      {
        ...nextTaskData,
        ...(req.user.role === 'teacher' ? assignmentData : {}),
      },
      {
        new: true,
        runValidators: true,
      }
      )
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
      $or:
        req.user.role === 'teacher'
          ? [{ createdBy: req.user._id }, { owner: req.user._id }]
          : [{ assignedTo: req.user._id, taskType: 'personal' }],
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const submitTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      assignedTo: req.user._id,
      taskType: 'assignment',
      $or: [{ visibleFrom: null }, { visibleFrom: { $lte: new Date() } }],
    });

    if (!task) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    task.submissionText = req.body.submissionText?.trim() || '';
    task.submissionFiles = (req.files || []).map((file) => ({
      url: `/uploads/submissions/${file.filename}`,
      filename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    }));
    task.submittedAt = new Date();
    task.status = 'submitted';
    task.isComplete = false;

    await task.save();

    const populatedTask = await populateTask(Task.findById(task._id));

    res.status(200).json({
      message: 'Submission sent to teacher.',
      task: populatedTask,
    });

    await createNotifications([
      {
        user: task.createdBy,
        type: 'submission_received',
        title: 'A student submitted work',
        message: `${task.title} is ready for review.`,
        classroom: task.classroom,
        task: task._id,
      },
    ]);
  } catch (error) {
    next(error);
  }
};

export const reviewTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
      taskType: 'assignment',
    });

    if (!task) {
      return res.status(404).json({ message: 'Assignment not found.' });
    }

    const reviewAction = req.body.reviewAction || 'reviewed';

    task.feedback = req.body.feedback?.trim() || '';
    task.grade =
      req.body.grade === null || req.body.grade === ''
        ? null
        : Number(req.body.grade);
    task.reviewedAt = new Date();
    task.status = reviewAction === 'completed' ? 'completed' : 'reviewed';
    task.isComplete = reviewAction === 'completed';

    await task.save();

    const populatedTask = await populateTask(Task.findById(task._id));

    res.status(200).json({
      message:
        reviewAction === 'completed'
          ? 'Assignment marked complete.'
          : 'Feedback saved for student.',
      task: populatedTask,
    });

    await createNotifications([
      {
        user: task.assignedTo,
        type: 'feedback_added',
        title:
          reviewAction === 'completed'
            ? 'Assignment marked completed'
            : 'Feedback added to your assignment',
        message: `${task.title} now has updated teacher feedback.`,
        classroom: task.classroom,
        task: task._id,
      },
    ]);
  } catch (error) {
    next(error);
  }
};
