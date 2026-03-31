import express from 'express';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  updatePreferences,
} from '../controller/authController.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getCurrentUser);
router.put('/preferences', protect, updatePreferences);

export default router;
