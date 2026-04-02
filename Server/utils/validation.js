const allowedPriorities = new Set(['low', 'medium', 'high']);
const allowedThemes = new Set(['light', 'dark', 'sunrise', 'ocean', 'forest']);
const allowedSummaryStyles = new Set(['compact', 'balanced', 'detailed']);
const allowedRoles = new Set(['teacher', 'student']);
const allowedTaskTypes = new Set(['personal', 'assignment']);
const allowedStatuses = new Set([
  'pending',
  'in_progress',
  'submitted',
  'completed',
  'reviewed',
]);

export const isValidEmail = (value = '') =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const validateAuthPayload = ({ email, name, password, role }, mode) => {
  if (!isValidEmail(email)) {
    return 'Enter a valid email address.';
  }

  if (mode === 'register' && (!name || name.trim().length < 2)) {
    return 'Name must be at least 2 characters long.';
  }

  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }

  if (mode === 'register' && role && !allowedRoles.has(role)) {
    return 'Role must be either teacher or student.';
  }

  return null;
};

export const normalizeTaskPayload = (payload = {}, fallbackPriority = 'medium') => {
  const title = payload.title?.trim();
  const description = payload.description?.trim() || '';
  const category = payload.category?.trim() || 'general';
  const priority = allowedPriorities.has(payload.priority)
    ? payload.priority
    : fallbackPriority;
  const dueDate = payload.dueDate ? new Date(payload.dueDate) : null;
  const visibleFrom = payload.visibleFrom ? new Date(payload.visibleFrom) : null;
  const taskType = allowedTaskTypes.has(payload.taskType)
    ? payload.taskType
    : 'personal';
  const status = allowedStatuses.has(payload.status) ? payload.status : 'pending';

  if (!title) {
    const error = new Error('Task title is required.');
    error.statusCode = 400;
    throw error;
  }

  return {
    title,
    description,
    category,
    priority,
    dueDate:
      dueDate && !Number.isNaN(dueDate.getTime()) ? dueDate : null,
    visibleFrom:
      visibleFrom && !Number.isNaN(visibleFrom.getTime()) ? visibleFrom : null,
    isComplete: Boolean(payload.isComplete),
    aiSummary: payload.aiSummary?.trim() || '',
    taskType,
    status,
    submissionText: payload.submissionText?.trim() || '',
    feedback: payload.feedback?.trim() || '',
  };
};

export const validatePreferencesPayload = (preferences = {}) => {
  const nextPreferences = {};

  if (preferences.theme) {
    if (!allowedThemes.has(preferences.theme)) {
      const error = new Error('Theme selection is invalid.');
      error.statusCode = 400;
      throw error;
    }
    nextPreferences.theme = preferences.theme;
  }

  if (preferences.defaultPriority) {
    if (!allowedPriorities.has(preferences.defaultPriority)) {
      const error = new Error('Default priority is invalid.');
      error.statusCode = 400;
      throw error;
    }
    nextPreferences.defaultPriority = preferences.defaultPriority;
  }

  if (typeof preferences.dailyDigest === 'boolean') {
    nextPreferences.dailyDigest = preferences.dailyDigest;
  }

  if (preferences.summaryStyle) {
    if (!allowedSummaryStyles.has(preferences.summaryStyle)) {
      const error = new Error('Summary style is invalid.');
      error.statusCode = 400;
      throw error;
    }
    nextPreferences.summaryStyle = preferences.summaryStyle;
  }

  return nextPreferences;
};

export const normalizeThemePreference = (theme = 'light') =>
  allowedThemes.has(theme) ? theme : 'light';
