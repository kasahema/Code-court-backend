import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorMiddleware.js';
import requestLogger from './middleware/requestLogger.js';
import authRoutes from './routes/authRoutes.js';
import organisationRoutes from './routes/organisationRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import questionTestCaseRoutes from './routes/questionTestCaseRoutes.js';
import platformQuestionRoutes from './routes/platformQuestionRoutes.js';
import platformQuestionTestCaseRoutes from './routes/platformQuestionTestCaseRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import assessmentQuestionRoutes from './routes/assessmentQuestionRoutes.js';
import assessmentInvitationRoutes from './routes/assessmentInvitationRoutes.js';
import candidateAssessmentRoutes from './routes/candidateAssessmentRoutes.js';
import assessmentAttemptRoutes from './routes/assessmentAttemptRoutes.js';
import codeExecutionRoutes from './routes/codeExecutionRoutes.js';
import platformQuesSubmissionRoutes from './routes/platformQuesSubmissionRoutes.js';
import assessmentSubmissionRoutes from './routes/assessmentSubmissionRoutes.js';


const app = express();

app.use(cors());
app.use(helmet());
app.use(requestLogger);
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

app.use('/api/organisations', assessmentInvitationRoutes);
app.use('/api/candidate/assessments', candidateAssessmentRoutes);

app.use('/api/candidate/assessments', assessmentAttemptRoutes);

app.use('/api/candidate/assessments', codeExecutionRoutes);

app.use('/api/candidate/assessments',assessmentSubmissionRoutes);

app.use('/api/candidate/practice', platformQuesSubmissionRoutes);

app.use(errorHandler);

export default app;
