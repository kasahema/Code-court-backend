import {
  getPlatformQuestions,
  createPlatformQuestion,
  publishPlatformQuestion,
  deletePlatformQuestion,
  getPlatformQuestionById,
  getAdminPlatformQuestions,
  getAdminPlatformQuestion,
  updatePlatformQuestion,
} from '../services/index.js';

export const getPlatformQuestionsController = async (
  req,
  res,
  next,
) => {
  try {
    const {
      search,
      difficulty,
      topic,
      page = 1,
      limit = 10,
    } = req.query;

    const result = await getPlatformQuestions({
      userId: req.user.id,
      search,
      difficulty,
      topic,
      page: Number(page),
      limit: Number(limit),
    });

    return res.status(200).json({
      success: true,
      message: 'Practice questions fetched successfully',
      data: result.questions,
      solvedQuestions: result.solvedQuestions,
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

export const getPlatformQuestionByIdController = async (
  req,
  res,
  next,
) => {
  try {
    const question = await getPlatformQuestionById(
      req.params.questionId,
    );

    return res.status(200).json({
      success: true,
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminPlatformQuestionsController = async (
  req,
  res,
  next,
) => {
  try {
    const questions = await getAdminPlatformQuestions();

    return res.status(200).json({
      success: true,
      data: questions,
    });

  } catch (error) {
    next(error);
  }
};

export const getAdminPlatformQuestionController = async (
  req,
  res,
  next,
) => {
  try {
    const question = await getAdminPlatformQuestion({
      questionId: req.params.questionId,
    });

    return res.status(200).json({
      success: true,
      data: question,
    });

  } catch (error) {
    next(error);
  }
};
export const updatePlatformQuestionController = async (
  req,
  res,
  next,
) => {
  try {
    const question = await updatePlatformQuestion({
      ...req.body,
      questionId: req.params.questionId,
    });

    return res.status(200).json({
      success: true,
      message: 'Platform question updated successfully',
      data: question,
    });

  } catch (error) {
    next(error);
  }
};
