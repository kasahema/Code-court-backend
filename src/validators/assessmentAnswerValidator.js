
import Joi from 'joi';

export const assessmentAnswerParamsSchema = Joi.object({
  assessmentId: Joi.string().uuid().required(),
  assessmentQuestionId: Joi.string().uuid().required(),
}).unknown(false);

export const saveAssessmentAnswerSchema = Joi.object({
  language: Joi.string()
    .valid('python', 'java')
    .required(),

  sourceCode: Joi.string()
    .allow('')
    .max(50000)
    .required(),
}).unknown(false);

export const getAssessmentAnswersParamsSchema = Joi.object({
  assessmentId: Joi.string().uuid().required(),
}).unknown(false);
