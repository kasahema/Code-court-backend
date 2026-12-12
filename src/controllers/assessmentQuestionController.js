
import {
  addQuestionToAssessment,
  getAssessmentQuestions,
  removeQuestionFromAssessment,
  updateAssessmentQuestion,
} from '../services/index.js';

export const addAssessmentQuestionController = async (req, res, next) => {
  try {
    const assessmentQuestion = await addQuestionToAssessment({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      questionId: req.body.questionId,
      userId: req.user.id,
      marks: req.body.marks,
    });

    return res.status(201).json({
      success: true,
      message: 'Question added to assessment successfully',
      data: assessmentQuestion,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssessmentQuestionsController = async (req, res, next) => {
  try {
    const questions = await getAssessmentQuestions({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

export const removeAssessmentQuestionController = async (req,res,next) => {
  try {
    const removedQuestion = await removeQuestionFromAssessment({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      assessmentQuestionId:
        req.params.assessmentQuestionId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Question removed from assessment successfully',
      data: removedQuestion,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAssessmentQuestionController = async (
  req, res, next,
) => {
  try {
    const assessmentQuestion = await updateAssessmentQuestion({
      organisationId: req.params.organisationId,
      assessmentId: req.params.assessmentId,
      assessmentQuestionId: req.params.assessmentQuestionId,
      userId: req.user.id,
      marks: req.body.marks,
      order: req.body.order,
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment question updated successfully',
      data: assessmentQuestion,
    });

  } catch (error) {
    next(error);
  }
};
