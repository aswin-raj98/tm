import logger from '../utils/logger.js';

export const sendWelcomeEmail = async ({ email, name }) => {
  logger.info('Simulated welcome email delivery.', { email, name });
  return {
    delivered: false,
    provider: 'stub',
    message: `Welcome email queued for ${email}.`,
  };
};

export default {
  sendWelcomeEmail,
};
