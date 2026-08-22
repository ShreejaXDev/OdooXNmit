import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { ENV } from './config/env';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware';
import { sendSuccess } from './utils/response';

const app: Application = express();

// Security Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false, // Allows avatar/doc images to load on frontend
  })
);

app.use(
  cors({
    origin: ENV.CORS_ORIGIN === '*' ? true : ENV.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Logging
if (ENV.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Swagger Documentation
try {
  const swaggerDocument = YAML.load(path.join(__dirname, 'docs/swagger.yaml'));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (e) {
  console.warn('Swagger documentation not loaded:', e);
}

// Health check endpoints
app.get('/api/health', (req: Request, res: Response) => {
  return sendSuccess(res, {
    status: 'online',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    company: ENV.COMPANY_NAME,
  }, 'Dayflow HRMS API is operational');
});

app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to Dayflow HRMS Backend API',
    docs: '/api/docs',
    health: '/api/health',
  });
});

// Mount Main API Routes
app.use('/api', routes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
