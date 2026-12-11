
import { runAssessmentCode,runPracticeCode } from '../services/index.js';

export const runAssessmentCodeController = async (req, res, next) => {
  try {
    const result = await runAssessmentCode({
      assessmentId: req.params.assessmentId,
      assessmentQuestionId: req.params.assessmentQuestionId,
      candidateUserId: req.user.id,
      language: req.body.language,
      sourceCode: req.body.sourceCode,
      customInput: req.body.customInput,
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

export const runPracticeCodeController = async (
  req,
  res,
  next,
) => {
  try {
    const result = await runPracticeCode({
      questionId: req.params.questionId,
      language: req.body.language,
      sourceCode: req.body.sourceCode,
      customInput: req.body.customInput,
    });

    return res.status(200).json({
      success: true,
      message: 'Code execution completed',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
