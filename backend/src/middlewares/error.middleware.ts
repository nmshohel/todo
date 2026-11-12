import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { ENV } from '../config/env.js';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors: any[] = err.errors || [];

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation Error';
    errors = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message,
    }));
  }
  // Handle Mongoose CastError (e.g. invalid ObjectId)
  else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    errors = [{ path: err.path, message: `Invalid ObjectId format` }];
  }
  // Handle Mongoose ValidationError
  else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Database Validation Error';
    errors = Object.values(err.errors).map((val: any) => ({
      path: val.path,
      message: val.message,
    }));
  }
  // Handle MongoDB duplicate key error (11000)
  else if (err.code === 11000) {
    statusCode = 409;
    const duplicatedField = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    message = `Duplicate resource value for field: ${duplicatedField}`;
    errors = [{ path: duplicatedField, message: `${duplicatedField} already exists` }];
  }

  // Log error on server console in development or if status is 500
  if (ENV.NODE_ENV === 'development' || statusCode === 500) {
    console.error(`[Error] ${statusCode} - ${message}:`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : undefined,
    ...(ENV.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

