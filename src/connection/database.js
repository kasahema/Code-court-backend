import { Sequelize } from 'sequelize';
import { config } from '../../config/config.js';

export const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: true,
      },
    },
  })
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
