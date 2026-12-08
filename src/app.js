
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import {errorHandler} from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import organisationRoutes from './routes/organisationRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import questionTestCaseRoutes from './routes/questionTestCaseRoutes.js';
import platformQuestionRoutes from './routes/platformQuestionRoutes.js';
import platformQuestionTestCaseRoutes from './routes/platformQuestionTestCaseRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import assessmentQuestionRoutes from './routes/assessmentQuestionRoutes.js';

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

app.use('/api/organisations', questionRoutes);

app.use('/api/organisations', questionTestCaseRoutes);

app.use('/api/platform/questions', platformQuestionRoutes);

app.use('/api/platform', platformQuestionTestCaseRoutes);

app.use('/api/organisations', assessmentRoutes);

app.use('/api/organisations', assessmentQuestionRoutes);

app.use(errorHandler);

export default app;
