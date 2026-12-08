
// import { z } from 'zod';

// export const registerSchema = z.object({
//   name: z.string()
//     .trim()
//     .min(2, 'Name must contain at least 2 characters')
//     .max(100),

//   email: z.string()
//     .trim()
//     .email('Please enter a valid email address'),

//   password: z.string()
//     .min(8, 'Password must contain at least 8 characters'),
// });

import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Name must contain at least 2 characters',
      'string.max': 'Name must contain at most 100 characters',
      'any.required': 'Name is required',
    }),

  email: Joi.string()
    .trim()
    .email()
    .required()
    .messages({
      'string.email': 'Please enter a valid email address',
      'any.required': 'Email is required',
    }),

  password: Joi.string()
    .min(8)
    .required()
    .messages({
      'string.min': 'Password must contain at least 8 characters',
      'any.required': 'Password is required',
    }),
});
