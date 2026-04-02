import cors from 'cors';
import express from 'express';
import path from 'path';
import aiRoutes from './routes/ai.routes.js';
import authRoutes from './routes/auth.routes.js';
import classroomRoutes from './routes/classroom.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import taskRoutes from './routes/task.routes.js';
import errorHandler from './middleware/error-handler.js';
import rateLimiter from './middleware/rateLimiter.js';

const app = express();
const defaultOrigins = ['http://localhost:5173'];

const allowedOrigins = (
  process.env.CLIENT_URLS ||
  process.env.CLIENT_URL ||
  defaultOrigins.join(',')
)
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(rateLimiter());
app.use('/uploads', express.static(path.resolve('uploads')));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ message: 'Server is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/classrooms', classroomRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api', taskRoutes);

app.use(errorHandler);

export default app;
