import express from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  reviewTask,
  submitTask,
  updateTask,
} from '../controller/taskController.js';
import protect from '../middleware/auth.middleware.js';
import uploadSubmissionFiles from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(protect);
router.route('/tasks').post(createTask).get(getTasks);
router.post('/tasks/:id/submit', uploadSubmissionFiles, submitTask);
router.post('/tasks/:id/review', reviewTask);
router.route('/tasks/:id').get(getTaskById).put(updateTask).delete(deleteTask);

export default router;
