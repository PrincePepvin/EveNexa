import 'dotenv/config';
import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  try {
    await mongoose.connect(uri, {
      dbName: 'evenexa',
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    console.log('MongoDB connected successfully');
  } catch {
    console.error('MongoDB connection failed. Check the URI format, credentials, and Atlas network access.');
    throw new Error('MongoDB connection failed');
  }
};

export { connectDB };
export default connectDB;
