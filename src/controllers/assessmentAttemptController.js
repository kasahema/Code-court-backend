import {
  getCandidateAssessmentDetails,
  startAssessmentAttempt,
  getAttemptQuestions,
} from '../services/index.js';

export const getCandidateAssessmentDetailsController = async (req,res,next) => {
  try {
    const assessment = await getCandidateAssessmentDetails({
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      data: assessment,
    });
  } catch (error) {
    next(error);
  }
};

export const startAssessmentAttemptController = async (req,res,next) => {
  try {
    const attempt = await startAssessmentAttempt({
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment attempt retrieved or started successfully',
      data: attempt,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttemptQuestionsController = async ( req, res, next) => {
  try {
    const data = await getAttemptQuestions({
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment questions retrieved successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};
