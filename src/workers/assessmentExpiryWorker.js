import { finalizeExpiredAssessments } from '../services/assessmentFinalizationService.js';
import logger from '../utils/logger.js';

let running = false;

export const startAssessmentExpiryWorker = () => {
  const checkExpiredAssessments = async () => {
    if (running) {
      return;
    }

    running = true;

    try {
      await finalizeExpiredAssessments();

    } catch (error) {
      logger.error('Assessment expiry check failed:',error.message);

    } finally {
      running = false;
    }
  };

  checkExpiredAssessments();

  return setInterval(
    checkExpiredAssessments,
    5000,
  );
};
