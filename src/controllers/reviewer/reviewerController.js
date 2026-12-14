import {
  getReviewAssessments,
  getAssessmentCandidates ,
  getAssessmentIntegrityEvents,
  getCandidateReview,
  updateReviewerNotes,
} from '../../services/index.js';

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

export const getAssessmentIntegrityEventsController = async (
  req,
  res,
  next,
) => {
  try {
    const {
      organisationId,
      assessmentId,
      attemptId,
    } = req.params;

    const events = await getAssessmentIntegrityEvents({
      organisationId,
      assessmentId,
      attemptId,
    });

    return res.status(200).json({
      success: true,
      message: 'Integrity events fetched successfully',
      data: events,
    });
  } catch (error) {
    next(error);
  }
};
export const getCandidateReviewController = async (
  req,
  res,
  next,
) => {
  try {
    const {
      organisationId,
      assessmentId,
      attemptId,
    } = req.params;

    const data = await getCandidateReview({
      organisationId,
      assessmentId,
      attemptId,
    });

    return res.status(200).json({
      success: true,
      message: 'Candidate review fetched successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateReviewerNotesController = async (
  req,
  res,
  next,
) => {
  try {
    const {
      organisationId,
      assessmentId,
      attemptId,
    } = req.params;

    const { reviewerNotes } = req.body;

    const data = await updateReviewerNotes({
      organisationId,
      assessmentId,
      attemptId,
      reviewerNotes,
    });

    return res.status(200).json({
      success: true,
      message: 'Reviewer notes updated successfully',
      data,
    });
  } catch (error) {
    next(error);
  }
};
