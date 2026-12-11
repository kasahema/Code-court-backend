
import {
  AssessmentAttempt,
  AssessmentQuestion,
  AssessmentAnswer,
  Assessment,
  Question,
} from '../models/index.js';
import AppError from '../utils/AppError.js';

const getActiveAttempt = async ({ assessmentId, candidateUserId }) => {
  const attempt = await AssessmentAttempt.findOne({
    where: {
      assessmentId,
      candidateUserId,
    },
  });

  if (!attempt) {
    throw new AppError('Assessment attempt not found', 404);
  }

  if (attempt.status === 'submitted') {
    throw new AppError('This assessment has already been submitted', 409);
  }

  if (attempt.status === 'expired') {
    throw new AppError('This assessment attempt has expired', 410);
  }

  const now = new Date();

  if (now >= attempt.deadlineAt) {
    await attempt.update({ status: 'expired' });
    throw new AppError('This assessment attempt has expired', 410);
  }

  return attempt;
};

export const saveAssessmentAnswer = async ({
  assessmentId,
  assessmentQuestionId,
  candidateUserId,
  language,
  sourceCode,
}) => {
  const attempt = await getActiveAttempt({
    assessmentId,
    candidateUserId,
  });

  const assessment = await Assessment.findByPk(assessmentId);

  if (!assessment) {
    throw new AppError('Assessment not found', 404);
  }

  const assessmentQuestion = await AssessmentQuestion.findOne({
    where: {
      id: assessmentQuestionId,
      assessmentId,
    },
    include: [
      {
        model: Question,
        as: 'question',
      },
    ],
  });

  if (!assessmentQuestion || !assessmentQuestion.question) {
    throw new AppError(
      'Question not found in this assessment',
      404,
    );
  }

  if (!assessment.allowedLanguages.includes(language)) {
    throw new AppError('Language not allowed', 400);
  }

  if (!assessmentQuestion.question.supportedLanguages.includes(language)) {
    throw new AppError(
      'Unsupported language for this question',
      400,
    );
  }

  if (new Date() >= attempt.deadlineAt) {
    throw new AppError('Assessment attempt has expired', 410);
  }

  let answer = await AssessmentAnswer.findOne({
    where: {
      attemptId: attempt.id,
      assessmentQuestionId,
    },
  });

  if (answer) {
    await answer.update({
      language,
      sourceCode,
    });
  } else {
    answer = await AssessmentAnswer.create({
      attemptId: attempt.id,
      assessmentQuestionId,
      language,
      sourceCode,
    });
  }

  return answer;
};

export const getAssessmentAnswers = async ({
  assessmentId,
  candidateUserId,
}) => {
  const attempt = await getActiveAttempt({
    assessmentId,
    candidateUserId,
  });

  return await AssessmentAnswer.findAll({
    where: {
      attemptId: attempt.id,
    },
    attributes: [
      'id',
      'assessmentQuestionId',
      'language',
      'sourceCode',
      'createdAt',
      'updatedAt',
    ],
    order: [['updatedAt', 'DESC']],
  });
};
