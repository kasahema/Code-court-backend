
import app from './app.js';
import { config } from '../config/config.js';
import {sequelize} from './connection/database.js';
import './models/index.js';
import { startAssessmentExpiryWorker } from './workers/assessmentExpiryWorker.js';

const startServer = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    console.log('Database connected successfully');

    startAssessmentExpiryWorker();

    app.listen(config.port, () => {
      console.log(`CodeCourt server running on port ${config.port}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error.message);
  }
};

startServer();

export default startServer;
