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
    ssl: process.env.DB_SSL,
    sslRejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED,
    sync: process.env.DB_SYNC === 'true',
  },

  execution: {
    mode: process.env.EXECUTION_MODE || 'docker',
    uid: process.env.EXECUTION_UID ? Number(process.env.EXECUTION_UID) : null,
    gid: process.env.EXECUTION_GID ? Number(process.env.EXECUTION_GID) : null,
  },

  smtp: {
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASS,
  },

  platformAdmin: {
    name: process.env.PLATFORM_ADMIN_NAME || 'Platform Admin',
    email: process.env.PLATFORM_ADMIN_EMAIL,
    password: process.env.PLATFORM_ADMIN_PASSWORD,
  },

  jwt_secret: process.env.JWT_SECRET,
  client_url: process.env.CLIENT_URL || 'http://localhost:5173',
};
