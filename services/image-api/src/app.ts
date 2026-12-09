import express from 'express';
import imageRoutes from './routes/image.routes';
import jobRoutes from './routes/job.routes';
import { errorHandler } from './middlewares/error.middleware';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'image-api',
    status: 'healthy',
  });
});

app.use('/images', imageRoutes);
app.use('/jobs', jobRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
});

app.use(errorHandler);

export default app;
