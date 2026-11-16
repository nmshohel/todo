import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { ENV } from './config/env.js';
import { authRoutes } from './modules/auth/auth.route.js';
import { todoRoutes } from './modules/todo/todo.route.js';
import { officeRoutes } from './modules/office/office.route.js';
import { organizationRoutes } from './modules/organization/organization.route.js';
import { billRoutes } from './modules/bill/bill.route.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.route.js';
import { notFoundHandler } from './middlewares/not-found.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { sendResponse } from './utils/response.js';

const app: Application = express();

// Security and utility middlewares
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (mobile apps, Postman, curl have no origin header)
      if (!origin) return callback(null, true);

      // In development, allow localhost, LAN IPs, and web frontend
      if (
        ENV.NODE_ENV === 'development' ||
        origin === ENV.CLIENT_URL ||
        origin.includes('localhost') ||
        origin.includes('192.168.') ||
        origin.includes('10.0.2.2')
      ) {
        return callback(null, true);
      }

      callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie', 'X-Requested-With'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check Endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Todo & Bill Management Backend API is running on Vercel',
  });
});

app.get('/api/v1/health', (req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Server is healthy',
    data: {
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      environment: ENV.NODE_ENV,
    },
  });
});

// Mount Modules under /api/v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/todos', todoRoutes);
app.use('/api/v1/offices', officeRoutes);
app.use('/api/v1/organizations', organizationRoutes);
app.use('/api/v1/bills', billRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

// 404 Route Not Found Handler
app.use(notFoundHandler);

// Centralized Error Handler Middleware
app.use(errorHandler);

export default app;
