const timestamp = () => new Date().toISOString();

const formatMessage = (level, message, meta) => {
  if (!meta) {
    return `[${timestamp()}] ${level}: ${message}`;
  }

  return `[${timestamp()}] ${level}: ${message} ${JSON.stringify(meta)}`;
};

export const logger = {
  info(message, meta) {
    console.log(formatMessage('INFO', message, meta));
  },
  warn(message, meta) {
    console.warn(formatMessage('WARN', message, meta));
  },
  error(message, meta) {
    console.error(formatMessage('ERROR', message, meta));
  },
};

export default logger;
