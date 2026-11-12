import app from './app.js';
import { ENV } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';

const startServer = async () => {
  try {
    // 1. Connect to MongoDB Atlas
    await connectDatabase();

    // 2. Start HTTP Server only after successful DB connection
    const server = app.listen(ENV.PORT, () => {
      console.log(`🚀 [server]: Backend running on http://localhost:${ENV.PORT}`);
      console.log(`🩺 [server]: Health check at http://localhost:${ENV.PORT}/api/v1/health`);
    });

    // Graceful shutdown handling
    const shutdown = async (signal: string) => {
      console.log(`\n⚠️ [server]: ${signal} received. Initiating graceful shutdown...`);
      server.close(async () => {
        console.log('[server]: HTTP server closed');
        await disconnectDatabase();
        process.exit(0);
      });

      // Force shutdown after timeout if graceful close hangs
      setTimeout(() => {
        console.error('❌ [server]: Forced shutdown due to timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('❌ [server]: Failed to start backend server:', error);
    process.exit(1);
  }
};

startServer();
