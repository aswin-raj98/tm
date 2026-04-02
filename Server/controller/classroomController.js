import Classroom from '../models/Classroom.js';
import Task from '../models/Task.js';

const buildInviteCode = () =>
  Math.random().toString(36).slice(2, 8).toUpperCase();

const populateClassroomQuery = () =>
  Classroom.find().populate('teacher', 'name email role').populate(
    'students',
    'name email role'
  );

const populateClassroom = (query) =>
  query
    .populate('teacher', 'name email role')
    .populate('students', 'name email role');

const getTeacherClassroom = (teacherId, classroomId) =>
  populateClassroom(
    Classroom.findOne({
      _id: classroomId,
      teacher: teacherId,
    })
  );

export const createClassroom = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: 'Classroom name is required.' });
    }

    const classroom = await Classroom.create({
      name,
      subject: req.body.subject?.trim() || '',
      section: req.body.section?.trim() || '',
      teacher: req.user._id,
      inviteCode: buildInviteCode(),
    });

    const populated = await Classroom.findById(classroom._id)
      .populate('teacher', 'name email role')
      .populate('students', 'name email role');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

export const updateClassroom = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();

    if (!name) {
      return res.status(400).json({ message: 'Classroom name is required.' });
    }

    const classroom = await populateClassroom(
      Classroom.findOneAndUpdate(
        {
          _id: req.params.id,
          teacher: req.user._id,
        },
        {
          name,
          subject: req.body.subject?.trim() || '',
          section: req.body.section?.trim() || '',
        },
        {
          new: true,
          runValidators: true,
        }
      )
    );

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    res.status(200).json(classroom);
  } catch (error) {
    next(error);
  }
};

export const archiveClassroom = async (req, res, next) => {
  try {
    const classroom = await populateClassroom(
      Classroom.findOneAndUpdate(
        {
          _id: req.params.id,
          teacher: req.user._id,
        },
        {
          archived: true,
        },
        {
          new: true,
        }
      )
    );

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    res.status(200).json({
      message: 'Classroom archived successfully.',
      classroom,
    });
  } catch (error) {
    next(error);
  }
};

export const removeStudentFromClassroom = async (req, res, next) => {
  try {
    const classroom = await getTeacherClassroom(req.user._id, req.params.id);

    if (!classroom || classroom.archived) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    const studentId = req.params.studentId;
    const hadStudent = classroom.students.some(
      (student) => student._id.toString() === studentId
    );

    if (!hadStudent) {
      return res.status(404).json({ message: 'Student not found in classroom.' });
    }

    classroom.students = classroom.students.filter(
      (student) => student._id.toString() !== studentId
    );
    await classroom.save();

    const refreshed = await getTeacherClassroom(req.user._id, req.params.id);

    res.status(200).json({
      message: 'Student removed from classroom.',
      classroom: refreshed,
    });
  } catch (error) {
    next(error);
  }
};

export const getClassrooms = async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'teacher'
        ? { teacher: req.user._id, archived: false }
        : { students: req.user._id, archived: false };

    const classrooms = await Classroom.find(filter)
      .populate('teacher', 'name email role')
      .populate('students', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json(classrooms);
  } catch (error) {
    next(error);
  }
};

export const getClassroomById = async (req, res, next) => {
  try {
    const baseQuery = {
      _id: req.params.id,
      archived: false,
    };

    const filter =
      req.user.role === 'teacher'
        ? { ...baseQuery, teacher: req.user._id }
        : { ...baseQuery, students: req.user._id };

    const classroom = await Classroom.findOne(filter)
      .populate('teacher', 'name email role')
      .populate('students', 'name email role');

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    res.status(200).json(classroom);
  } catch (error) {
    next(error);
  }
};

export const joinClassroom = async (req, res, next) => {
  try {
    const inviteCode = req.body.inviteCode?.trim().toUpperCase();

    if (!inviteCode) {
      return res.status(400).json({ message: 'Invite code is required.' });
    }

    const classroom = await Classroom.findOne({
      inviteCode,
      archived: false,
    });

    if (!classroom) {
      return res.status(404).json({ message: 'Invite code is invalid.' });
    }

    if (classroom.teacher.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: 'Teachers cannot join their own classroom as a student.',
      });
    }

    if (!classroom.students.some((studentId) => studentId.equals(req.user._id))) {
      classroom.students.push(req.user._id);
      await classroom.save();
    }

    const populated = await Classroom.findById(classroom._id)
      .populate('teacher', 'name email role')
      .populate('students', 'name email role');

    res.status(200).json(populated);
  } catch (error) {
    next(error);
  }
};

export const getClassroomAnalytics = async (req, res, next) => {
  try {
    if (req.user.role === 'teacher') {
      const classrooms = await Classroom.find({
        teacher: req.user._id,
        archived: false,
      }).select('_id name');

      const classroomIds = classrooms.map((classroom) => classroom._id);
      const tasks = await Task.find({
        classroom: { $in: classroomIds },
        taskType: 'assignment',
      }).select('classroom status dueDate grade');

      const now = new Date();
      const summary = {
        totalClassrooms: classrooms.length,
        totalAssignments: tasks.length,
        pendingReview: tasks.filter((task) => task.status === 'submitted').length,
        overdueAssignments: tasks.filter(
          (task) =>
            task.dueDate &&
            new Date(task.dueDate) < now &&
            !['completed', 'reviewed'].includes(task.status)
        ).length,
        averageGrade:
          tasks.filter((task) => typeof task.grade === 'number').length > 0
            ? Math.round(
                tasks
                  .filter((task) => typeof task.grade === 'number')
                  .reduce((sum, task) => sum + task.grade, 0) /
                  tasks.filter((task) => typeof task.grade === 'number').length
              )
            : null,
      };

      res.status(200).json(summary);
      return;
    }

    const tasks = await Task.find({
      assignedTo: req.user._id,
      taskType: 'assignment',
      $or: [{ visibleFrom: null }, { visibleFrom: { $lte: new Date() } }],
    }).select('status dueDate grade');
    const now = new Date();

    res.status(200).json({
      totalClassrooms: await Classroom.countDocuments({
        students: req.user._id,
        archived: false,
      }),
      assignedCount: tasks.length,
      submittedCount: tasks.filter((task) => task.status === 'submitted').length,
      reviewedCount: tasks.filter((task) =>
        ['reviewed', 'completed'].includes(task.status)
      ).length,
      overdueAssignments: tasks.filter(
        (task) =>
          task.dueDate &&
          new Date(task.dueDate) < now &&
          !['completed', 'reviewed'].includes(task.status)
      ).length,
      averageGrade:
        tasks.filter((task) => typeof task.grade === 'number').length > 0
          ? Math.round(
              tasks
                .filter((task) => typeof task.grade === 'number')
                .reduce((sum, task) => sum + task.grade, 0) /
                tasks.filter((task) => typeof task.grade === 'number').length
            )
          : null,
    });
  } catch (error) {
    next(error);
  }
};

export const getClassroomInsights = async (req, res, next) => {
  try {
    const classroom = await Classroom.findOne(
      req.user.role === 'teacher'
        ? { _id: req.params.id, teacher: req.user._id, archived: false }
        : { _id: req.params.id, students: req.user._id, archived: false }
    )
      .populate('teacher', 'name email role')
      .populate('students', 'name email role');

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    const taskFilter =
      req.user.role === 'teacher'
        ? { classroom: classroom._id, taskType: 'assignment' }
        : {
            classroom: classroom._id,
            taskType: 'assignment',
            assignedTo: req.user._id,
            $or: [{ visibleFrom: null }, { visibleFrom: { $lte: new Date() } }],
          };

    const tasks = await Task.find(taskFilter)
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 })
      .limit(20);

    const now = new Date();
    const baseStats = {
      taskCount: tasks.length,
      submittedCount: tasks.filter((task) => task.status === 'submitted').length,
      reviewedCount: tasks.filter((task) =>
        ['reviewed', 'completed'].includes(task.status)
      ).length,
      completedCount: tasks.filter((task) => task.status === 'completed').length,
      overdueCount: tasks.filter(
        (task) =>
          task.dueDate &&
          new Date(task.dueDate) < now &&
          !['completed', 'reviewed'].includes(task.status)
      ).length,
    };

    const response = {
      classroom,
      stats: baseStats,
      recentTasks: tasks.slice(0, 8),
    };

    if (req.user.role === 'teacher') {
      response.studentBreakdown = classroom.students.map((student) => {
        const studentTasks = tasks.filter(
          (task) => task.assignedTo?._id?.toString() === student._id.toString()
        );

        return {
          student,
          taskCount: studentTasks.length,
          submittedCount: studentTasks.filter((task) => task.status === 'submitted')
            .length,
          completedCount: studentTasks.filter((task) => task.status === 'completed')
            .length,
          averageGrade:
            studentTasks.filter((task) => typeof task.grade === 'number').length > 0
              ? Math.round(
                  studentTasks
                    .filter((task) => typeof task.grade === 'number')
                    .reduce((sum, task) => sum + task.grade, 0) /
                    studentTasks.filter((task) => typeof task.grade === 'number')
                      .length
                )
              : null,
        };
      });
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getStudentHistory = async (req, res, next) => {
  try {
    const classroom = await Classroom.findOne({
      _id: req.params.id,
      teacher: req.user._id,
    })
      .populate('teacher', 'name email role')
      .populate('students', 'name email role');

    if (!classroom || classroom.archived) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    const student = classroom.students.find(
      (entry) => entry._id.toString() === req.params.studentId
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found in classroom.' });
    }

    const tasks = await Task.find({
      classroom: classroom._id,
      assignedTo: req.params.studentId,
      taskType: 'assignment',
    })
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role')
      .sort({ createdAt: -1 });

    const gradedTasks = tasks.filter((task) => typeof task.grade === 'number');

    res.status(200).json({
      classroom: {
        _id: classroom._id,
        name: classroom.name,
        subject: classroom.subject,
        section: classroom.section,
      },
      student,
      stats: {
        totalAssignments: tasks.length,
        submittedCount: tasks.filter((task) => task.status === 'submitted').length,
        reviewedCount: tasks.filter((task) =>
          ['reviewed', 'completed'].includes(task.status)
        ).length,
        completedCount: tasks.filter((task) => task.status === 'completed').length,
        averageGrade:
          gradedTasks.length > 0
            ? Math.round(
                gradedTasks.reduce((sum, task) => sum + task.grade, 0) /
                  gradedTasks.length
              )
            : null,
        latestSubmissionAt:
          tasks.find((task) => task.submittedAt)?.submittedAt || null,
      },
      history: tasks.slice(0, 20),
    });
  } catch (error) {
    next(error);
  }
};

export const getActivitySummary = async (req, res, next) => {
  try {
    const now = new Date();
    const dueSoonThreshold = new Date(now.getTime() + 1000 * 60 * 60 * 72);

    if (req.user.role === 'teacher') {
      const classrooms = await Classroom.find({
        teacher: req.user._id,
        archived: false,
      }).select('_id name');
      const classroomIds = classrooms.map((classroom) => classroom._id);

      const tasks = await Task.find({
        classroom: { $in: classroomIds },
        taskType: 'assignment',
      })
        .populate('assignedTo', 'name')
        .populate('classroom', 'name')
        .sort({ updatedAt: -1 });

      const awaitingReview = tasks.filter((task) => task.status === 'submitted');
      const overdue = tasks.filter(
        (task) =>
          task.dueDate &&
          new Date(task.dueDate) < now &&
          !['reviewed', 'completed'].includes(task.status)
      );

      res.status(200).json({
        role: 'teacher',
        counters: {
          awaitingReview: awaitingReview.length,
          overdueAssignments: overdue.length,
          totalActiveClassrooms: classrooms.length,
        },
        items: [
          ...awaitingReview.slice(0, 5).map((task) => ({
            id: `submitted-${task._id}`,
            type: 'submission',
            title: `${task.assignedTo?.name || 'A student'} submitted work`,
            detail: task.title,
            classroomName: task.classroom?.name || 'Classroom',
            status: task.status,
            dueDate: task.dueDate,
            timestamp: task.submittedAt || task.updatedAt,
            taskId: task._id,
          })),
          ...overdue.slice(0, 3).map((task) => ({
            id: `overdue-${task._id}`,
            type: 'overdue',
            title: `${task.title} is overdue`,
            detail: task.assignedTo?.name || 'Student assignment',
            classroomName: task.classroom?.name || 'Classroom',
            status: task.status,
            dueDate: task.dueDate,
            timestamp: task.dueDate,
            taskId: task._id,
          })),
        ]
          .sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp))
          .slice(0, 8),
      });
      return;
    }

    const tasks = await Task.find({
      assignedTo: req.user._id,
      taskType: 'assignment',
    })
      .populate('createdBy', 'name')
      .populate('classroom', 'name')
      .sort({ updatedAt: -1 });

    const dueSoon = tasks.filter(
      (task) =>
        task.dueDate &&
        new Date(task.dueDate) >= now &&
        new Date(task.dueDate) <= dueSoonThreshold &&
        !['reviewed', 'completed', 'submitted'].includes(task.status)
    );
    const feedbackReady = tasks.filter((task) =>
      ['reviewed', 'completed'].includes(task.status)
    );
    const pendingAssignments = tasks.filter((task) =>
      ['pending', 'in_progress', 'submitted'].includes(task.status)
    );

    res.status(200).json({
      role: 'student',
      counters: {
        dueSoon: dueSoon.length,
        feedbackReady: feedbackReady.length,
        pendingAssignments: pendingAssignments.length,
      },
      items: [
        ...feedbackReady.slice(0, 4).map((task) => ({
          id: `feedback-${task._id}`,
          type: 'feedback',
          title: `Feedback is ready for ${task.title}`,
          detail: task.feedback || 'Your teacher reviewed this assignment.',
          classroomName: task.classroom?.name || 'Classroom',
          status: task.status,
          dueDate: task.dueDate,
          timestamp: task.reviewedAt || task.updatedAt,
          taskId: task._id,
          grade: task.grade,
        })),
        ...dueSoon.slice(0, 4).map((task) => ({
          id: `due-soon-${task._id}`,
          type: 'due_soon',
          title: `${task.title} is due soon`,
          detail: `Teacher: ${task.createdBy?.name || 'Teacher'}`,
          classroomName: task.classroom?.name || 'Classroom',
          status: task.status,
          dueDate: task.dueDate,
          timestamp: task.dueDate,
          taskId: task._id,
        })),
      ]
        .sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp))
        .slice(0, 8),
    });
  } catch (error) {
    next(error);
  }
};
