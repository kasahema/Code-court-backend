// import { z } from 'zod';

// export const getPlatformQuestionsQuerySchema = z.object({
//   search: z.string().trim().optional(),

//   difficulty: z.enum(['easy', 'medium', 'hard']).optional(),

//   topic: z.string().trim().optional(),

//   language: z.enum(['python', 'java']).optional(),

//   page: z.coerce.number().int().min(1).default(1).optional(),

//   limit: z.coerce.number().int().min(1).max(50).default(10).optional(),
// });


// export const createPlatformQuestionSchema = z.object({
//   title: z.string().trim().min(1).max(200),

//   description: z.string().trim().min(1),

//   difficulty: z.enum(['easy', 'medium', 'hard']),

//   inputFormat: z.string().trim().min(1),

//   outputFormat: z.string().trim().min(1),

//   constraints: z.string().nullable().optional(),

//   marks: z.number().int().min(1).default(10),

//   topicTags: z.array(z.string().trim().min(1)).default([]),

//   supportedLanguages: z
//     .array(z.enum(['python', 'java']))
//     .min(1),
// }).strict();

import Joi from 'joi';

export const getPlatformQuestionsQuerySchema = Joi.object({
  search: Joi.string().trim().optional(),

  difficulty: Joi.string()
    .valid('easy', 'medium', 'hard')
    .optional(),

  topic: Joi.string().trim().optional(),

  language: Joi.string()
    .valid('python', 'java')
    .optional(),

  page: Joi.number()
    .integer()
    .min(1)
    .default(1),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(10),
});

export const createPlatformQuestionSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(1)
    .max(200)
    .required(),

  description: Joi.string()
    .trim()
    .min(1)
    .required(),

  difficulty: Joi.string()
    .valid('easy', 'medium', 'hard')
    .required(),

  inputFormat: Joi.string()
    .trim()
    .min(1)
    .required(),

  outputFormat: Joi.string()
    .trim()
    .min(1)
    .required(),

  constraints: Joi.string()
    .allow(null)
    .optional(),

  marks: Joi.number()
    .integer()
    .min(1)
    .default(10),

  topicTags: Joi.array()
    .items(Joi.string().trim().min(1))
    .default([]),

  supportedLanguages: Joi.array()
    .items(Joi.string().valid('python', 'java'))
    .min(1)
    .required(),
}).unknown(false);
