
import { createAssessment } from '../services/index.js';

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
