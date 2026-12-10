
import { submitAssessment, getCandidateAssessmentResults } from '../services/index.js';

export const submitAssessmentController = async (req, res, next) => {
  try {
    const result = await submitAssessment({
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
      answers: req.body.answers,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment submitted and results released successfully',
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
