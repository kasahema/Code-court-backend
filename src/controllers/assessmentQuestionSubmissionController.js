import { submitAssessmentQuestion }
  from '../services/assessmentQuestionSubmissionService.js';

export const submitAssessmentQuestionController = async (
  req,
  res,
  next,
) => {
  try {
    const result = await submitAssessmentQuestion({
      assessmentId: req.params.assessmentId,
      assessmentQuestionId: req.params.assessmentQuestionId,
      userId: req.user.id,
      language: req.body.language,
      sourceCode: req.body.sourceCode,
    });

    return res.status(201).json({
      success: true,
      message: 'Question submission recorded',
      data: result,
    });

  } catch (error) {
    next(error);
  }
};
