import {
  getPlatformQuestions,
  createPlatformQuestion,
  publishPlatformQuestion,
  deletePlatformQuestion,
} from '../services/index.js';

export const getPlatformQuestionsController = async (req, res, next) => {
  try {
    const data = await getPlatformQuestions({
      ...req.query,
    });
    const result = await getPlatformQuestions(data);

    return res.status(200).json({
      success: true,
      data: result.questions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const createPlatformQuestionController = async (req, res, next) => {
  try {
    const question = await createPlatformQuestion({
      userId: req.user.id,
      ...req.body,
    });

    return res.status(201).json({
      success: true,
      message: 'Platform question created successfully',
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const publishPlatformQuestionController = async (req, res, next) => {
  try {
    const question = await publishPlatformQuestion({
      questionId: req.params.questionId,
    });

    return res.status(200).json({
      success: true,
      message: 'Platform question published successfully',
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePlatformQuestionController = async (req, res, next) => {
  try {
    const question = await deletePlatformQuestion({
      questionId: req.params.questionId,
    });

    return res.status(200).json({
      success: true,
      message: 'Platform question removed successfully',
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
