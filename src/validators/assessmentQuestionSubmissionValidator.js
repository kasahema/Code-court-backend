import Joi from 'joi';

export const submitQuestionParamsSchema = Joi.object({
  assessmentId: Joi.string().uuid().required(),
  assessmentQuestionId: Joi.string().uuid().required(),
}).unknown(false);

export const submitQuestionSchema = Joi.object({
  language: Joi.string()
    .valid('python', 'java')
    .required(),

  sourceCode: Joi.string()
    .trim()
    .min(1)
    .max(50000)
    .required(),
}).unknown(false);
