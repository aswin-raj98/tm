import cors from 'cors';
import express from 'express';
import aiRoutes from './routes/ai.routes.js';
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import errorHandler from './middleware/error-handler.js';
import rateLimiter from './middleware/rateLimiter.js';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(rateLimiter());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', taskRoutes);

app.use(errorHandler);

export default app;
