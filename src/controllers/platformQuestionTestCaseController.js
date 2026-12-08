
import {
  createPlatformTestCase,
  getPlatformTestCases,
  updatePlatformTestCase,
  deletePlatformTestCase,
} from '../services/index.js';

export const createPlatformTestCaseController = async (req,res,next) => {
  try {

    const testCase = await createPlatformTestCase({
      questionId: req.params.questionId,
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

export const getPlatformTestCasesController = async (req,res,next) => {
  try {
    const testCases = await getPlatformTestCases({
      questionId: req.params.questionId,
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

export const updatePlatformTestCaseController = async (req,res,next) => {
  try {
    const testCase = await updatePlatformTestCase({
      questionId: req.params.questionId,
      testCaseId: req.params.testCaseId,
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

export const deletePlatformTestCaseController = async (req,res,next) => {
  try {
    const testCase = await deletePlatformTestCase({
      questionId: req.params.questionId,
      testCaseId: req.params.testCaseId,
    });

    return res.status(200).json({
      success: true,
      message: 'Test case deleted successfully',
      data: testCase,
    });
  } catch (error) {
    next(error);
  }
};
