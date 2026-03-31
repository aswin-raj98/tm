const requestStore = new Map();

const cleanup = (key, now, windowMs) => {
  const timestamps = requestStore.get(key) || [];
  const nextTimestamps = timestamps.filter((value) => now - value < windowMs);
  requestStore.set(key, nextTimestamps);
  return nextTimestamps;
};

export const rateLimiter = ({ limit = 120, windowMs = 60_000 } = {}) => {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    const timestamps = cleanup(key, now, windowMs);

    if (timestamps.length >= limit) {
      return res.status(429).json({
        message: 'Too many requests. Please slow down and try again shortly.',
      });
    }

    timestamps.push(now);
    requestStore.set(key, timestamps);
    next();
  };
};

export default rateLimiter;
