import express from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  updateTask,
} from '../controller/taskController.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.route('/tasks').post(createTask).get(getTasks);
router.route('/tasks/:id').get(getTaskById).put(updateTask).delete(deleteTask);

export default router;
