import mongoose from 'mongoose';
import { ENV } from './env.js';

let isConnected = false;

export const connectDatabase = async (): Promise<void> => {
  if (isConnected || mongoose.connection.readyState >= 1) {
    return;
  }

  try {
    const db = await mongoose.connect(ENV.MONGODB_URI);
    isConnected = db.connections[0].readyState === 1;
    console.log('✅ [database]: MongoDB connected successfully');
  } catch (error) {
    console.error('❌ [database]: Initial MongoDB connection failed:', error);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
    throw error;
  }
};

export const disconnectDatabase = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('[database]: MongoDB connection closed successfully');
  } catch (error) {
    console.error('[database]: Error during MongoDB disconnect:', error);
  }
};
