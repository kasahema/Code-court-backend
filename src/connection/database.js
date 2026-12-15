import { Sequelize } from 'sequelize';
import { config } from '../../config/config.js';

const databaseUrl = config.database.url
  ? new URL(config.database.url)
  : null;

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
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: true,
        },
      },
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
