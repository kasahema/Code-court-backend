import bcrypt from 'bcrypt';
import app from './app.js';
import { config } from '../config/config.js';
import { sequelize } from './connection/database.js';
import { User } from './models/index.js';
import logger from './utils/logger.js';

const bootstrapPlatformAdmin = async () => {
  const rawEmail = config.platformAdmin.email;
  if (!rawEmail) return;

  const email = rawEmail.trim().toLowerCase();
  const existingUser = await User.findOne({ where: { email } });

  if (existingUser) {
    if (existingUser.role !== 'platform_admin' || !existingUser.isActive) {
      await existingUser.update({ role: 'platform_admin', isActive: true });
      logger.info(`Promoted existing user to platform_admin: ${email}`);
    } else {
      logger.info(`Platform admin already exists: ${email}`);
    }
    return;
  }

  if (!config.platformAdmin.password) {
    logger.warn('PLATFORM_ADMIN_PASSWORD not set; skipping admin creation');
    return;
  }

  const hashedPassword = await bcrypt.hash(config.platformAdmin.password, 12);

  await User.create({
    name: config.platformAdmin.name.trim(),
    email,
    password: hashedPassword,
    role: 'platform_admin',
    isActive: true,
  });

  logger.info(`Platform admin created: ${email}`);
};

const startServer = async () => {
  try {
    await sequelize.authenticate();

    logger.info('Database connected successfully');

    if (process.env.NODE_ENV !== 'production' || config.database.sync) {
      await sequelize.sync({ alter: true });
    }

    await bootstrapPlatformAdmin();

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
