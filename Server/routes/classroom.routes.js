import express from 'express';
import {
  createAnnouncement,
  getClassroomAnnouncements,
} from '../controller/announcementController.js';
import {
  archiveClassroom,
  createClassroom,
  getActivitySummary,
  getClassroomAnalytics,
  getClassroomById,
  getClassroomInsights,
  getClassrooms,
  getStudentHistory,
  joinClassroom,
  removeStudentFromClassroom,
  updateClassroom,
} from '../controller/classroomController.js';
import protect from '../middleware/auth.middleware.js';
import requireRole from '../middleware/role.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/activity/summary', getActivitySummary);
router.get('/analytics/summary', getClassroomAnalytics);
router.get('/insights/:id', getClassroomInsights);
router.get('/:id/announcements', getClassroomAnnouncements);
router.post('/:id/announcements', requireRole('teacher'), createAnnouncement);
router.get('/:id/students/:studentId/history', requireRole('teacher'), getStudentHistory);
router.patch('/:id', requireRole('teacher'), updateClassroom);
router.post('/:id/archive', requireRole('teacher'), archiveClassroom);
router.delete(
  '/:id/students/:studentId',
  requireRole('teacher'),
  removeStudentFromClassroom
);
router.get('/', getClassrooms);
router.post('/join/with-code', requireRole('student'), joinClassroom);
router.post('/', requireRole('teacher'), createClassroom);
router.get('/:id', getClassroomById);

export default router;
