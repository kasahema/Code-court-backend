
import Joi from 'joi';

export const runAssessmentCodeParamsSchema = Joi.object({
  assessmentId: Joi.string().uuid().required(),
  assessmentQuestionId: Joi.string().uuid().required(),
}).unknown(false);

export const runAssessmentCodeSchema = Joi.object({
  language: Joi.string()
    .valid('python', 'java')
    .required(),

  sourceCode: Joi.string()
    .min(1)
    .max(50000)
    .required(),
}).unknown(false);
