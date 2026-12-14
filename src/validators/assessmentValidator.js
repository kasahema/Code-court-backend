
import Joi from 'joi';

export const createAssessmentSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required(),

  instructions: Joi.string().trim().min(1).required(),

  opensAt: Joi.date().iso().required(),

  closesAt: Joi.date()
    .iso()
    .greater(Joi.ref('opensAt'))
    .required()
    .messages({
      'date.greater': 'Closing date must be later than opening date',
    }),

  durationMinutes: Joi.number().integer().min(1).required(),

  timeZone: Joi.string().trim().min(1).default('UTC'),

  allowedLanguages: Joi.array()
    .items(Joi.string().valid('python', 'java'))
    .min(1)
    .unique()
    .required(),
  restrictClipboard: Joi.boolean()
    .strict()
    .default(false),

  trackTabVisibility: Joi.boolean()
    .strict()
    .default(false),

  warnOnTabReturn: Joi.when('trackTabVisibility', {
    is: true,
    then: Joi.boolean().strict().default(false),
    otherwise: Joi.boolean().strict().valid(false).default(false),
  }),
}).unknown(false);
