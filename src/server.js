
import app from './app.js';
import { config } from '../config/config.js';
import {sequelize} from './connection/database.js';
import './models/index.js';
import logger from './utils/logger.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    logger.info('Database connected successfully');

    app.listen(config.port, () => {
      logger.info(`CodeCourt server running on port ${config.port}`);
    });

  } catch (error) {
    logger.error('Failed to start server:', error.message);
  }
};

startServer();

export default startServer;
