import {
  recordIntegrityEvent,
} from '../services/index.js';

export const recordIntegrityEventController = async (
  req,
  res,
  next,
) => {
  try {
    const { assessmentId } = req.params;

    const {
      assessmentQuestionId,
      eventType,
    } = req.body;

    const event = await recordIntegrityEvent({
      assessmentId,
      candidateUserId: req.user.id,
      assessmentQuestionId,
      eventType,
    });

    return res.status(201).json({
      success: true,
      message: 'Integrity event recorded',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};
