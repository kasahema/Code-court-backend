
import {
  saveAssessmentAnswer,
  getAssessmentAnswers,
} from '../services/index.js';

export const saveAssessmentAnswerController = async (req, res, next) => {
  try {
    const answer = await saveAssessmentAnswer({
      assessmentId: req.params.assessmentId,
      assessmentQuestionId: req.params.assessmentQuestionId,
      candidateUserId: req.user.id,
      language: req.body.language,
      sourceCode: req.body.sourceCode,
    });

    return res.status(200).json({
      success: true,
      message: 'Answer saved successfully',
      data: answer,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentAnswersController = async (req, res, next) => {
  try {
    const answers = await getAssessmentAnswers({
      assessmentId: req.params.assessmentId,
      candidateUserId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      count: answers.length,
      data: answers,
    });
  } catch (error) {
    next(error);
  }
};
