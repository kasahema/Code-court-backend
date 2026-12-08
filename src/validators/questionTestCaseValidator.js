// import { z } from 'zod';

// export const createQuestionTestCaseSchema = z
//   .object({
//     input: z.string(),

//     expectedOutput: z
//       .string()
//       .min(1, 'Expected output is required'),

//     type: z.enum(['visible', 'hidden']),

//     explanation: z.string().nullable().optional(),

//     order: z.number().int().min(1).optional(),
//   })
//   .superRefine((data, ctx) => {
//     if (data.type === 'hidden' && data.explanation?.trim()) {
//       ctx.addIssue({
//         code: 'custom',
//         path: ['explanation'],
//         message: 'Hidden test cases cannot have explanations',
//       });
//     }
//   });


// export const updateQuestionTestCaseSchema = z
//   .object({
//     input: z.string().optional(),

//     expectedOutput: z
//       .string()
//       .min(1, 'Expected output is required')
//       .optional(),

//     type: z.enum(['visible', 'hidden']).optional(),

//     explanation: z.string().nullable().optional(),

//     order: z.number().int().min(1).optional(),
//   })
//   .superRefine((data, ctx) => {
//     if (Object.keys(data).length === 0) {
//       ctx.addIssue({
//         code: 'custom',
//         message: 'At least one field must be provided',
//       });
//     }

//     if (data.type === 'hidden' && data.explanation?.trim()) {
//       ctx.addIssue({
//         code: 'custom',
//         path: ['explanation'],
//         message: 'Hidden test cases cannot have explanations',
//       });
//     }
//   });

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
