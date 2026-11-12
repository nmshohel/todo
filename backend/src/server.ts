import app from './app.js';
import { ENV } from './config/env.js';

const PORT = ENV.PORT;

const server = app.listen(PORT, () => {
  console.log(`[server]: Backend server is running on http://localhost:${PORT}`);
  console.log(`[server]: Health check available at http://localhost:${PORT}/api/v1/health`);
});

// Handle graceful shutdown signals
process.on('SIGTERM', () => {
  console.log('[server]: SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('[server]: HTTP server closed');
  });
});

process.on('SIGINT', () => {
  console.log('[server]: SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('[server]: HTTP server closed');
  });
});

