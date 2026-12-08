
// const validateMiddleware = (schema, source = 'body') => {
//   return (req, res, next) => {
//     const result = schema.validate(req[source]);

//     if (!result.success) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation failed',
//         errors: result.error.issues.map((issue) => ({
//           field: issue.path.join('.'),
//           message: issue.message,
//         })),
//       });
//     }

//     next();
//   };
// };

// export default validateMiddleware;

const validationMiddleware = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
    });

    if (error) {
      const errors = error.details.map((detail) => detail.message);

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    req.body = value;

    next();
  };
};

export default validationMiddleware;
