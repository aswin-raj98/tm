const errorHandler = (error, _req, res, _next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      message: 'That value already exists. Please use a different one.',
    });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource id' });
  }

  console.error(error);

  return res.status(error.statusCode || 500).json({
    message: error.message || 'Internal server error',
  });
};

export default errorHandler;
