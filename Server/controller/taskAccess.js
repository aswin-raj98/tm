import Classroom from '../models/Classroom.js';
import User from '../models/User.js';

const resolveTeacherClassroom = async ({ classroomId, user }) => {
  const classroom = await Classroom.findOne({
    _id: classroomId,
    teacher: user._id,
    archived: false,
  });

  if (!classroom) {
    const error = new Error('You can only assign tasks inside your own classroom.');
    error.statusCode = 403;
    throw error;
  }

  return classroom;
};

export const resolveAssignmentTargets = async ({ payload, user }) => {
  if (payload.taskType !== 'assignment') {
    return {
      assignedTo: user._id,
      classroom: null,
      createdBy: user._id,
      owner: user._id,
    };
  }

  if (user.role !== 'teacher') {
    const error = new Error('Only teachers can assign classroom tasks.');
    error.statusCode = 403;
    throw error;
  }

  if (!payload.assignedTo || !payload.classroom) {
    const error = new Error('Assignment tasks need a classroom and a student.');
    error.statusCode = 400;
    throw error;
  }

  const classroom = await resolveTeacherClassroom({
    classroomId: payload.classroom,
    user,
  });

  if (
    !classroom.students.some(
      (studentId) => studentId.toString() === payload.assignedTo
    )
  ) {
    const error = new Error('Selected student does not belong to this classroom.');
    error.statusCode = 400;
    throw error;
  }

  const student = await User.findOne({
    _id: payload.assignedTo,
    role: 'student',
  });

  if (!student) {
    const error = new Error('Assignments can only be sent to students.');
    error.statusCode = 400;
    throw error;
  }

  return {
    assignedTo: student._id,
    classroom: classroom._id,
    createdBy: user._id,
    owner: student._id,
  };
};

export const resolveBulkAssignmentTargets = async ({ payload, user }) => {
  if (payload.taskType !== 'assignment' || !payload.assignToWholeClass) {
    return null;
  }

  if (!payload.classroom) {
    const error = new Error('Bulk assignment requires a classroom.');
    error.statusCode = 400;
    throw error;
  }

  const classroom = await resolveTeacherClassroom({
    classroomId: payload.classroom,
    user,
  });

  const students = await User.find({
    _id: { $in: classroom.students },
    role: 'student',
  }).select('_id');

  if (students.length === 0) {
    const error = new Error('This classroom has no students yet.');
    error.statusCode = 400;
    throw error;
  }

  return {
    classroomId: classroom._id,
    studentIds: students.map((student) => student._id),
  };
};
