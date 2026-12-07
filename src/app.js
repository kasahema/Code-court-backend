
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {errorHandler} from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import organisationRoutes from './routes/organisationRoutes.js';

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to CodeCourt backend',
  });
});

app.use('/api/auth', authRoutes);

app.use('/api/organisations', organisationRoutes);

app.use(errorHandler);

export default app;
