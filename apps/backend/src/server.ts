import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/user.routes';
import lifeProfileRoutes from './modules/life-profile/life-profile.routes';
import goalRoutes from './modules/goals/goal.routes';
import habitRoutes from './modules/habits/habit.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/life-profile', lifeProfileRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/habits', habitRoutes);

app.use(errorHandler);

async function start(): Promise<void> {
  await connectDatabase();
  app.listen(env.PORT, () => {
    console.log(`Backend server running on port ${env.PORT}`);
  });
}

start();
