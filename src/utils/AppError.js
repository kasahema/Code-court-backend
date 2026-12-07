class AppError extends Error {
  statusCode;

  constructor(message, statusCode) {
    super(message);

    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export default AppError;
