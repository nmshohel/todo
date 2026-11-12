import mongoose from 'mongoose';
import { ENV } from './env.js';

export const connectDatabase = async (): Promise<void> => {
  try {
    mongoose.connection.on('connected', () => {
      console.log('✅ [database]: MongoDB connected successfully');
    });

    mongoose.connection.on('error', (err) => {
      console.error('❌ [database]: MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ [database]: MongoDB disconnected');
    });

    await mongoose.connect(ENV.MONGODB_URI);
  } catch (error) {
    console.error('❌ [database]: Initial MongoDB connection failed:', error);
    process.exit(1);
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    console.log('[database]: MongoDB connection closed successfully');
  } catch (error) {
    console.error('[database]: Error during MongoDB disconnect:', error);
  }
};

