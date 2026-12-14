import Joi from 'joi';

export const recordIntegrityEventSchema = Joi.object({
  eventType: Joi.string()
    .valid(
      'tab_hidden',
      'tab_visible',
      'copy_attempt',
      'cut_attempt',
      'paste_attempt',
    )
    .required(),

  assessmentQuestionId: Joi.string()
    .uuid()
    .allow(null)
    .default(null),
}).unknown(false);
