
import Joi from 'joi';

export const assessmentAnswerParamsSchema = Joi.object({
  assessmentId: Joi.string().uuid().required(),
  assessmentQuestionId: Joi.string().uuid().required(),
}).unknown(false);

export const saveAssessmentAnswerSchema = Joi.object({
  sourceCode: Joi.string().allow('').required(),
}).unknown(false);

export const getAssessmentAnswersParamsSchema = Joi.object({
  assessmentId: Joi.string().uuid().required(),
}).unknown(false);
