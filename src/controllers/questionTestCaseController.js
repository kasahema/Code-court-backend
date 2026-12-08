
import {
  createQuestionTestCase,
  getQuestionTestCases,
  updateQuestionTestCase,
  deleteQuestionTestCase,
} from '../services/index.js';

export const createQuestionTestCaseController = async (req, res, next) => {
  try {
    const testCase = await createQuestionTestCase({
      organisationId: req.params.organisationId,
      questionId: req.params.questionId,
      userId: req.user.id,
      ...req.body,
    });

    return res.status(201).json({
      success: true,
      message: 'Test case created successfully',
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuestionTestCasesController = async (req, res, next) => {
  try {
    const testCases = await getQuestionTestCases({
      organisationId: req.params.organisationId,
      questionId: req.params.questionId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      count: testCases.length,
      data: testCases,
    });
  } catch (error) {
    next(error);
  }
};

export const updateQuestionTestCaseController = async (req, res, next) => {
  try {
    const testCase = await updateQuestionTestCase({
      organisationId: req.params.organisationId,
      questionId: req.params.questionId,
      testCaseId: req.params.testCaseId,
      userId: req.user.id,
      ...req.body,
    });

    return res.status(200).json({
      success: true,
      message: 'Test case updated successfully',
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuestionTestCaseController = async (req, res, next) => {
  try {
    await deleteQuestionTestCase({
      organisationId: req.params.organisationId,
      questionId: req.params.questionId,
      testCaseId: req.params.testCaseId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'Test case deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
