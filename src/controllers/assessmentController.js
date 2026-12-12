
import {
  createAssessment,
  publishAssessment,
  getOrganisationAssessments,
  getOrganisationAssessment,
  updateOrganisationAssessment,
} from '../services/index.js';

export const createAssessmentController = async (req, res, next) => {
  try {
    const assessment = await createAssessment({
      organisationId: req.params.organisationId,
      userId: req.user.id,
      ...req.body,
    });

    return res.status(201).json({
      success: true,
      message: 'Assessment created successfully',
      data: assessment,
    });
  } catch (error) {
    next(error);
  }
};

export const publishAssessmentController = async (req, res, next) => {
  try {
    const assessment = await publishAssessment({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment published successfully',
      data: assessment,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganisationAssessmentsController = async (
  req, res, next,
) => {
  try {
    const assessments = await getOrganisationAssessments({
      organisationId: req.params.organisationId,
    });

    return res.status(200).json({
      success: true,
      data: assessments,
    });

  } catch (error) {
    next(error);
  }
};

export const getOrganisationAssessmentController = async (
  req, res, next,
) => {
  try {
    const assessment = await getOrganisationAssessment({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
    });

    return res.status(200).json({
      success: true,
      data: assessment,
    });

  } catch (error) {
    next(error);
  }
};

export const updateOrganisationAssessmentController = async (
  req, res, next,
) => {
  try {
    const assessment = await updateOrganisationAssessment({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      title: req.body.title,
      instructions: req.body.instructions,
      opensAt: req.body.opensAt,
      closesAt: req.body.closesAt,
      durationMinutes: req.body.durationMinutes,
      allowedLanguages: req.body.allowedLanguages,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment updated successfully',
      data: assessment,
    });

  } catch (error) {
    next(error);
  }
};
