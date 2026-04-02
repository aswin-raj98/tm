import Announcement from '../models/Announcement.js';
import Classroom from '../models/Classroom.js';
import Notification from '../models/Notification.js';
import Task from '../models/Task.js';

export const createNotifications = async (notifications = []) => {
  if (notifications.length === 0) {
    return [];
  }

  return Notification.insertMany(notifications);
};

export const syncReleasedAssignments = async () => {
  const now = new Date();
  const tasks = await Task.find({
    taskType: 'assignment',
    visibleFrom: { $ne: null, $lte: now },
    releaseNotifiedAt: null,
  })
    .populate('classroom', 'name')
    .populate('assignedTo', 'name');

  if (tasks.length === 0) {
    return;
  }

  await createNotifications(
    tasks.map((task) => ({
      user: task.assignedTo._id,
      type: 'assignment_released',
      title: 'A scheduled assignment is now available',
      message: `${task.title} is now visible in ${task.classroom?.name || 'your classroom'}.`,
      classroom: task.classroom?._id || null,
      task: task._id,
    }))
  );

  await Task.updateMany(
    { _id: { $in: tasks.map((task) => task._id) } },
    { $set: { releaseNotifiedAt: now } }
  );
};

export const syncPublishedAnnouncements = async () => {
  const now = new Date();
  const announcements = await Announcement.find({
    $or: [{ publishAt: null }, { publishAt: { $lte: now } }],
    publishedAt: null,
  }).populate('classroom', 'name students');

  if (announcements.length === 0) {
    return;
  }

  const notifications = [];

  announcements.forEach((announcement) => {
    announcement.classroom?.students?.forEach((studentId) => {
      notifications.push({
        user: studentId,
        type: 'announcement_posted',
        title: announcement.title,
        message: announcement.message,
        classroom: announcement.classroom._id,
        announcement: announcement._id,
      });
    });
  });

  await createNotifications(notifications);

  await Announcement.updateMany(
    { _id: { $in: announcements.map((announcement) => announcement._id) } },
    { $set: { publishedAt: now } }
  );
};

export const syncAutomationVisibility = async () => {
  await syncReleasedAssignments();
  await syncPublishedAnnouncements();
};

export const getTeacherClassroom = async (teacherId, classroomId) =>
  Classroom.findOne({
    _id: classroomId,
    teacher: teacherId,
    archived: false,
  });
