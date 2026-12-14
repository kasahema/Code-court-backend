import {
  Assessment,
  AssessmentAttempt,
  AssessmentQuestion,
  AssessmentIntegrityEvent,
} from '../models/index.js';
import {sequelize} from '../connection/database.js';
import AppError from '../utils/AppError.js';

export const recordIntegrityEvent = async ({
  assessmentId,
  candidateUserId,
  assessmentQuestionId,
  eventType,
}) => {
  return sequelize.transaction(async (transaction) => {
    const attempt = await AssessmentAttempt.findOne({
      where: {
        assessmentId,
        candidateUserId,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!attempt) {
      throw new AppError('Assessment attempt not found',404);
    }

    if (attempt.status !== 'in_progress') {
      throw new AppError('Assessment attempt is no longer active',409);
    }

    const assessment = await Assessment.findByPk(
      assessmentId,
      {
        attributes: [
          'id',
          'restrictClipboard',
          'trackTabVisibility',
        ],
        transaction,
      },
    );

    if (!assessment) {
      throw new AppError('Assessment not found', 404);
    }

    const isVisibilityEvent = [
      'tab_hidden',
      'tab_visible',
    ].includes(eventType);

    const isClipboardEvent = [
      'copy_attempt',
      'cut_attempt',
      'paste_attempt',
    ].includes(eventType);

    if (
      isVisibilityEvent &&
      !assessment.trackTabVisibility
    ) {
      throw new AppError(
        'Visibility tracking is disabled',
        403,
      );
    }

    if (
      isClipboardEvent &&
      !assessment.restrictClipboard
    ) {
      throw new AppError(
        'Clipboard restriction is disabled',
        403,
      );
    }

    if (!isVisibilityEvent && !isClipboardEvent) {
      throw new AppError('Invalid event type', 400);
    }

    if (assessmentQuestionId) {
      const question = await AssessmentQuestion.findOne({
        where: {
          id: assessmentQuestionId,
          assessmentId,
        },
        attributes: ['id'],
        transaction,
      });

      if (!question) {
        throw new AppError(
          'Invalid assessment question',
          400,
        );
      }
    }

    const [rows] = await sequelize.query(
      'SELECT clock_timestamp() AS now',
      { transaction },
    );

    const now = new Date(rows[0].now);

    if (now >= new Date(attempt.deadlineAt)) {
      throw new AppError(
        'Assessment deadline has passed',
        410,
      );
    }

    const event = await AssessmentIntegrityEvent.create(
      {
        attemptId: attempt.id,
        assessmentQuestionId,
        eventType,
        createdAt: now,
      },
      { transaction },
    );

    return event;
  });
};
