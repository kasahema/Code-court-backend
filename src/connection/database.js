import { Sequelize } from 'sequelize';
import { config } from '../../config/config.js';

const databaseUrl = config.database.url
  ? new URL(config.database.url)
  : null;

const getSslDialectOptions = (url) => {
  const isInternalHost =
    url.hostname.endsWith('.railway.internal') ||
    url.hostname === 'localhost' ||
    url.hostname === '127.0.0.1';

  const sslEnabled =
    config.database.ssl !== undefined
      ? config.database.ssl !== 'false'
      : !isInternalHost;

  if (!sslEnabled) {
    return {};
  }

  const rejectUnauthorized =
    config.database.sslRejectUnauthorized !== 'false';

  return {
    ssl: {
      require: true,
      rejectUnauthorized,
    },
  };
};

export const sequelize = databaseUrl
  ? new Sequelize(
    decodeURIComponent(databaseUrl.pathname.slice(1)),
    decodeURIComponent(databaseUrl.username),
    decodeURIComponent(databaseUrl.password),
    {
      host: databaseUrl.hostname,
      port: Number(databaseUrl.port) || 5432,
      dialect: 'postgres',
      logging: false,
      dialectOptions: getSslDialectOptions(databaseUrl),
    },
  )
  : new Sequelize(
    config.database.db_name,
    config.database.db_user,
    config.database.db_password,
    {
      host: config.database.db_host,
      port: Number(config.database.db_port) || 5432,
      dialect: 'postgres',
      logging: false,
    },
  );
