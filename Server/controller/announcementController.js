import Announcement from '../models/Announcement.js';
import Classroom from '../models/Classroom.js';
import { createNotifications, getTeacherClassroom, syncPublishedAnnouncements } from '../services/notificationService.js';

const populateAnnouncement = (query) =>
  query
    .populate('classroom', 'name subject section')
    .populate('createdBy', 'name email role');

export const getClassroomAnnouncements = async (req, res, next) => {
  try {
    await syncPublishedAnnouncements();

    const classroomFilter =
      req.user.role === 'teacher'
        ? { _id: req.params.id, teacher: req.user._id, archived: false }
        : { _id: req.params.id, students: req.user._id, archived: false };

    const classroom = await Classroom.findOne(classroomFilter);

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    const announcementFilter =
      req.user.role === 'teacher'
        ? { classroom: classroom._id }
        : {
            classroom: classroom._id,
            $or: [{ publishAt: null }, { publishAt: { $lte: new Date() } }],
          };

    const announcements = await populateAnnouncement(
      Announcement.find(announcementFilter)
    ).sort({ createdAt: -1 });

    res.status(200).json(announcements);
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req, res, next) => {
  try {
    const classroom = await Classroom.findOne({
      _id: req.params.id,
      teacher: req.user._id,
      archived: false,
    }).populate('students', '_id');

    if (!classroom) {
      return res.status(404).json({ message: 'Classroom not found.' });
    }

    const title = req.body.title?.trim();
    const message = req.body.message?.trim();
    const publishAt = req.body.publishAt ? new Date(req.body.publishAt) : null;

    if (!title || !message) {
      return res.status(400).json({ message: 'Announcement title and message are required.' });
    }

    const announcement = await Announcement.create({
      classroom: classroom._id,
      createdBy: req.user._id,
      title,
      message,
      publishAt:
        publishAt && !Number.isNaN(publishAt.getTime()) ? publishAt : null,
      publishedAt:
        publishAt && publishAt > new Date() ? null : new Date(),
    });

    if (!announcement.publishAt || announcement.publishAt <= new Date()) {
      await createNotifications(
        classroom.students.map((student) => ({
          user: student._id,
          type: 'announcement_posted',
          title,
          message,
          classroom: classroom._id,
          announcement: announcement._id,
        }))
      );
    }

    const populated = await populateAnnouncement(
      Announcement.findById(announcement._id)
    );

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};
