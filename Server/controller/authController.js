import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendWelcomeEmail } from '../services/emailService.js';
import logger from '../utils/logger.js';
import {
  normalizeThemePreference,
  validateAuthPayload,
  validatePreferencesPayload,
} from '../utils/validation.js';

const signToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: '7d',
  });

const buildAuthResponse = (user) => ({
  token: signToken(user._id.toString()),
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    preferences: {
      ...user.preferences,
      theme: normalizeThemePreference(user.preferences?.theme),
    },
  },
});

export const registerUser = async (req, res, next) => {
  try {
    const errorMessage = validateAuthPayload(req.body, 'register');

    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const email = req.body.email.trim().toLowerCase();
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const user = await User.create({
      email,
      name: req.body.name.trim(),
      password: req.body.password,
      role: req.body.role || 'student',
    });

    await sendWelcomeEmail({ email: user.email, name: user.name });
    logger.info('Registered new user.', { userId: user._id.toString() });

    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const errorMessage = validateAuthPayload(req.body, 'login');

    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const email = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.status(200).json(buildAuthResponse(user));
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res) => {
  res.status(200).json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      preferences: {
        ...req.user.preferences,
        theme: normalizeThemePreference(req.user.preferences?.theme),
      },
    },
  });
};

export const updatePreferences = async (req, res, next) => {
  try {
    const updates = validatePreferencesPayload(req.body.preferences);

    if (req.body.name?.trim()) {
      req.user.name = req.body.name.trim();
    }

    req.user.preferences = {
      ...req.user.preferences,
      ...updates,
    };

    await req.user.save();

    res.status(200).json({
      message: 'Settings saved successfully.',
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        preferences: {
          ...req.user.preferences,
          theme: normalizeThemePreference(req.user.preferences?.theme),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
