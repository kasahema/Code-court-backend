import { getReviewAssessments, getAssessmentCandidates } from '../../services/index.js';

export const getReviewAssessmentsController = async (
  req,
  res,
  next,
) => {
  try {
    const { organisationId } = req.params;

    const data = await getReviewAssessments({
      organisationId,
    });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentCandidatesController = async (
  req,
  res,
  next,
) => {
  try {
    const { organisationId, assessmentId } = req.params;

    const data = await getAssessmentCandidates({
      organisationId,
      assessmentId,
    });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};
