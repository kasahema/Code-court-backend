
import {
  createQuestion,
  getOrganisationQuestions,
  publishQuestion,
  deleteOrganisationQuestion,
} from '../services/index.js';

export const createQuestionController = async (req, res) => {
  const question = await createQuestion({
    organisationId: req.params.organisationId,
    userId: req.user.id,

    title: req.body.title,
    description: req.body.description,
    difficulty: req.body.difficulty,
    inputFormat: req.body.inputFormat,
    outputFormat: req.body.outputFormat,
    constraints: req.body.constraints,
    marks: req.body.marks,
    topicTags: req.body.topicTags,
    supportedLanguages: req.body.supportedLanguages,
    starterCode: req.body.starterCode,
  });

  return res.status(201).json({
    success: true,
    message: 'Question created successfully',
    data: question,
  });
};

export const getOrganisationQuestionsController = async (req, res) => {
  const questions = await getOrganisationQuestions({
    organisationId: req.params.organisationId,
    userId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    count: questions.length,
    data: questions,
  });
};

export const publishQuestionController = async (req, res, next) => {
  try {
    const question = await publishQuestion({
      organisationId: req.params.organisationId,
      questionId: req.params.questionId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Question published successfully',
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOrganisationQuestionController = async (req, res, next) => {
  try {
    const question = await deleteOrganisationQuestion({
      organisationId: req.params.organisationId,
      questionId: req.params.questionId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Question removed successfully',
      data: {
        id: question.id,
        title: question.title,
        deletedAt: question.deletedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
