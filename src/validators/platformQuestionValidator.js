import Joi from 'joi';

export const getPlatformQuestionsQuerySchema = Joi.object({
  search: Joi.string().trim().optional(),

  difficulty: Joi.string().valid('easy', 'medium', 'hard').optional(),

  topic: Joi.string().trim().optional(),

  page: Joi.number().integer().min(1).default(1),

  limit: Joi.number().integer().min(1).max(50).default(10),
});

export const createPlatformQuestionSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),

  description: Joi.string().trim().min(1).required(),

  difficulty: Joi.string()
    .valid('easy', 'medium', 'hard')
    .required(),

  inputFormat: Joi.string().trim().min(1).required(),

  outputFormat: Joi.string().trim().min(1).required(),

  constraints: Joi.string().trim().min(1).required(),

  marks: Joi.number()
    .integer()
    .min(1)
    .max(2147483647)
    .required(),

  topicTags: Joi.array()
    .items(Joi.string().trim().min(1).max(255))
    .unique()
    .required(),

  supportedLanguages: Joi.array()
    .items(Joi.string().valid('python', 'java'))
    .min(1)
    .unique()
    .required(),
}).unknown(false);

export const updatePlatformQuestionSchema =
  createPlatformQuestionSchema;

export const platformQuestionParamsSchema = Joi.object({
  questionId: Joi.string().uuid().required(),
});
