import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorMiddleware.js';
import requestLogger from './middleware/requestLogger.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', 1);
app.use(cors());
app.use(helmet());
app.use(requestLogger);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to CodeCourt backend',
  });
});

app.use('/api',routes);

app.use(errorHandler);

export default app;
