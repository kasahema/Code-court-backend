import Joi from 'joi';

export const addAssessmentQuestionSchema = Joi.object({
  questionId: Joi.string().uuid().required(),

  marks: Joi.number()
    .integer()
    .min(1)
    .max(2147483647)
    .optional(),
}).unknown(false);

export const updateAssessmentQuestionSchema = Joi.object({
  marks: Joi.number()
    .integer()
    .min(1)
    .max(2147483647)
    .required(),

  order: Joi.number()
    .integer()
    .min(1)
    .required(),
}).unknown(false);
