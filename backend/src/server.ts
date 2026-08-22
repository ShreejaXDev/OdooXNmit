import app from './app';
import { ENV } from './config/env';
import prisma from './utils/prisma';

const startServer = async () => {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('✅ Neon PostgreSQL Database connected successfully');

    app.listen(ENV.PORT, () => {
      console.log(`🚀 Dayflow HRMS Backend running on http://localhost:${ENV.PORT}`);
      console.log(`📚 Interactive API Docs: http://localhost:${ENV.PORT}/api/docs`);
      console.log(`🩺 Health Check: http://localhost:${ENV.PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
