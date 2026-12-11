import {
  AssessmentAttempt,
  Assessment,
  AssessmentQuestion,
  AssessmentQuestionSubmission,
  Question,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

export const getCandidateAssessmentResults = async ({
  attemptId,
  userId,
}) => {
  const attempt = await AssessmentAttempt.findOne({
    where: {
      id: attemptId,
      candidateUserId: userId,
    },
    include: [
      {
        model: Assessment,
        as: 'assessment',
        attributes: ['id', 'title'],
      },
    ],
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found',404);
  }

  if (attempt.status === 'in_progress') {
    throw new AppError('Assessment is still in progress',409);
  }

  const result = {
    assessmentId: attempt.assessmentId,
    assessmentTitle: attempt.assessment?.title,
    attemptId: attempt.id,
    status: attempt.status,
    judgingStatus: attempt.judgingStatus,
    startedAt: attempt.startedAt,
    deadlineAt: attempt.deadlineAt,
    submittedAt: attempt.submittedAt,
    resultsReleasedAt: attempt.resultsReleasedAt,
  };

  if (
    attempt.judgingStatus !== 'completed' ||
    !attempt.resultsReleasedAt
  ) {
    return {
      ...result,
      totalEarnedMarks: null,
      totalPossibleMarks: null,
      questions: [],
    };
  }

  const questions = await AssessmentQuestion.findAll({
    where: {
      assessmentId: attempt.assessmentId,
    },
    include: [
      {
        model: Question,
        as: 'question',
        attributes: ['id', 'title', 'difficulty'],
      },
    ],
    order: [['order', 'ASC']],
  });

  const submissions =
    await AssessmentQuestionSubmission.findAll({
      where: {
        attemptId: attempt.id,
        isCounting: true,
        judgingStatus: 'completed',
      },
    });

  const submissionMap = new Map();

  for (const submission of submissions) {
    submissionMap.set(
      submission.assessmentQuestionId,
      submission,
    );
  }

  const questionResults = questions.map((question) => {
    const submission = submissionMap.get(question.id);

    const marks = Number(question.marks);

    const earnedMarks =
      submission && submission.totalTestCases > 0
        ? (
          marks * submission.passedTestCases
        ) / submission.totalTestCases
        : 0;

    return {
      assessmentQuestionId: question.id,
      questionId: question.questionId,
      order: question.order,
      title: question.question?.title,
      earnedMarks: Number(earnedMarks.toFixed(2)),
    };
  });

  return {
    ...result,
    totalEarnedMarks: Number(attempt.totalEarnedMarks),
    totalPossibleMarks: attempt.totalPossibleMarks,
    questions: questionResults,
  };
};
