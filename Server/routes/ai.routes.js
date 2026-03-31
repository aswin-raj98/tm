import express from 'express';
import {
  createDailyPlan,
  summarizeTask,
} from '../controller/smartAssistantCtrl.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.post('/summary/:taskId', summarizeTask);
router.post('/daily-plan', createDailyPlan);

export default router;
