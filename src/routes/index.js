import express from 'express';
import authRoutes from './authRoutes.js';
import organisationRoutes from './organisationRoutes.js';
import questionRoutes from './questionRoutes.js';
import questionTestCaseRoutes from './questionTestCaseRoutes.js';
import platformQuestionRoutes from './platformQuestionRoutes.js';
import platformQuestionTestCaseRoutes from './platformQuestionTestCaseRoutes.js';
import assessmentRoutes from './assessmentRoutes.js';
import assessmentQuestionRoutes from './assessmentQuestionRoutes.js';
import assessmentInvitationRoutes from './assessmentInvitationRoutes.js';
import candidateAssessmentRoutes from './candidateAssessmentRoutes.js';
import assessmentAttemptRoutes from './assessmentAttemptRoutes.js';
import codeExecutionRoutes from './codeExecutionRoutes.js';
import platformQuesSubmissionRoutes from './platformQuesSubmissionRoutes.js';
import assessmentSubmissionRoutes from './assessmentSubmissionRoutes.js';
import platformDashboardRoutes from './platformDashboardRoutes.js';
import platformOrganisationRoutes from './platformOrganisationRoutes.js';
import platformUserRoutes from './platformUserRoutes.js';
import reviewerRoutes from './reviewerRoutes.js';

const app = express();

app.use('/auth', authRoutes);

app.use('/organisations', organisationRoutes);

app.use('/organisations', questionRoutes);

app.use('/platform/questions', platformQuestionRoutes);

app.use('/platform', platformQuestionTestCaseRoutes);

app.use('/organisations', assessmentRoutes);

app.use('/organisations', assessmentQuestionRoutes);

app.use('/organisations', assessmentInvitationRoutes);

app.use('/organisations', questionTestCaseRoutes);

app.use('/candidate/assessments', candidateAssessmentRoutes);

app.use('/candidate/assessments', assessmentAttemptRoutes);

app.use('/candidate/assessments', codeExecutionRoutes);

app.use('/candidate/assessments',assessmentSubmissionRoutes);

app.use('/candidate/practice', platformQuesSubmissionRoutes);

app.use('/platform/dashboard', platformDashboardRoutes);

app.use('/platform/organisations',platformOrganisationRoutes);

app.use('/platform/users', platformUserRoutes);

app.use('/organisations', reviewerRoutes);

export default app;
