
import {
  submitPlatformQuesCode,
  getPlatformQuesSubmissionHistory,
  getPlatfornQuesSubmissionDetails,
} from '../services/index.js';

export const submitPlatformQuesCodeController = async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const { language, sourceCode } = req.body;

    const result = await submitPlatformQuesCode({
      userId: req.user.id,
      questionId,
      language,
      sourceCode,
    });

    return res.status(201).json({
      success: true,
      message:
        result.status === 'accepted'
          ? 'Congratulations! All test cases passed.'
          : 'Submission evaluated.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const getPlatformQuesSubmissionHistoryController = async (req,res,next) => {
  try {
    const { questionId } = req.params;

    const submissions = await getPlatformQuesSubmissionHistory({
      userId: req.user.id,
      questionId,
    });

    return res.status(200).json({
      success: true,
      message: 'Submission history fetched successfully',
      data: submissions,
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformQuesSubmissionDetailsController = async (req,res,next) => {
  try {
    const { submissionId } = req.params;

    const submission = await getPlatfornQuesSubmissionDetails({
      userId: req.user.id,
      submissionId,
    });

    return res.status(200).json({
      success: true,
      message: 'Submission details fetched successfully',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};
