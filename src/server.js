import app from './app.js';
import { config } from '../config/config.js';
import { sequelize } from './connection/database.js';
import './models/index.js';
import logger from './utils/logger.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();

    logger.info('Database connected successfully');

    if (process.env.NODE_ENV !== 'production' || config.database.sync) {
      await sequelize.sync({ alter: true });
    }

    const port = Number(process.env.PORT || config.port || 5000);

    app.listen(port, '0.0.0.0', () => {
      logger.info(`CodeCourt server running on port ${port}`);
    });

  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

export default startServer;
