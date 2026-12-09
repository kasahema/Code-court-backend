
import { runAssessmentCode } from '../services/codeExecutionService.js';

export const runAssessmentCodeController = async (req, res, next) => {
  try {
    const result = await runAssessmentCode({
      assessmentId: req.params.assessmentId,
      assessmentQuestionId: req.params.assessmentQuestionId,
      candidateUserId: req.user.id,
      language: req.body.language,
      sourceCode: req.body.sourceCode,
    });

    return res.status(200).json({
      success: true,
      message: 'Code executed successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
