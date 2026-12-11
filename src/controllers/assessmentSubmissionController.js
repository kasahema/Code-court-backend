
import { getCandidateAssessmentResults } from '../services/index.js';
import { AssessmentAttempt } from '../models/index.js';
import AppError from '../utils/AppError.js';
import { finalizeAssessment }from '../services/assessmentFinalizationService.js';

export const submitAssessmentController = async (req,res,next) => {
  try {
    const attempt = await AssessmentAttempt.findOne({
      where: {
        assessmentId: req.params.assessmentId,
        candidateUserId: req.user.id,
      },
    });

    if (!attempt) {
      throw new AppError('Assessment attempt not found',404);
    }

    const result = await finalizeAssessment({
      attemptId: attempt.id,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment finished successfully',
      data: result,
    });

  } catch (error) {
    next(error);
  }
};

export const getCandidateAssessmentResultsController = async (
  req,
  res,
  next,
) => {
  try {
    const result = await getCandidateAssessmentResults({
      attemptId: req.params.attemptId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment results retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
