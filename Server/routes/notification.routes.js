import express from 'express';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controller/notificationController.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getNotifications);
router.post('/read-all', markAllNotificationsRead);
router.post('/:id/read', markNotificationRead);

export default router;
