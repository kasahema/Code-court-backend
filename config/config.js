export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',

  database: {
    url: process.env.DATABASE_URL,
    db_name: process.env.DB_NAME,
    db_user: process.env.DB_USER,
    db_host: process.env.DB_HOST,
    db_password: process.env.DB_PASSWORD,
    db_port: process.env.DB_PORT,
  },

  smtp: {
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASS,
  },

  jwt_secret: process.env.JWT_SECRET,
  client_url: process.env.CLIENT_URL || 'http://localhost:5173',
};
