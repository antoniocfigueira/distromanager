import cors from 'cors';
import express from 'express';
import aiRoutes from './src/routes/aiRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import { requireAuth } from './src/middleware/authMiddleware.js';
import { testConnection } from './src/services/db.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api', requireAuth, aiRoutes);

app.get('/health', async (req, res) => {
  const database = await testConnection();

  res.json({
    success: true,
    message: 'DistroManager API',
    database
  });
});

app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(500).json({
    success: false,
    error: error.message
  });
});

export default app;
