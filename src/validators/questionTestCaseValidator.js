import Joi from 'joi';

export const createQuestionTestCaseSchema = Joi.object({
  input: Joi.string().required(),

  expectedOutput: Joi.string()
    .min(1)
    .required()
    .messages({
      'string.min': 'Expected output is required',
    }),

  type: Joi.string()
    .valid('visible', 'hidden')
    .required(),

  explanation: Joi.string()
    .allow(null)
    .optional(),

  order: Joi.number()
    .integer()
    .min(1)
    .optional(),
}).custom((data, helpers) => {
  if (data.type === 'hidden' && data.explanation?.trim()) {
    return helpers.error('custom.hiddenExplanation');
  }

  return data;
}).messages({
  'custom.hiddenExplanation': 'Hidden test cases cannot have explanations',
});

export const updateQuestionTestCaseSchema = Joi.object({
  input: Joi.string().optional(),

  expectedOutput: Joi.string()
    .min(1)
    .optional()
    .messages({
      'string.min': 'Expected output is required',
    }),

  type: Joi.string()
    .valid('visible', 'hidden')
    .optional(),

  explanation: Joi.string()
    .allow(null)
    .optional(),

  order: Joi.number()
    .integer()
    .min(1)
    .optional(),
})
  .min(1)
  .messages({
    'object.min': 'At least one field must be provided',
  })
  .custom((data, helpers) => {
    if (data.type === 'hidden' && data.explanation?.trim()) {
      return helpers.error('custom.hiddenExplanation');
    }
    return data;
  })
  .messages({
    'custom.hiddenExplanation': 'Hidden test cases cannot have explanations',
  });
