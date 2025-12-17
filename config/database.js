import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    // Default connection string - user provided: mongodb://adminshivam:secretshivam12@localhost:27017/
    // We'll append the database name
    const defaultURI = 'mongodb://adminshivam:secretshivam12@localhost:27017/data-vis-mahi?authSource=admin';
    const mongoURI = process.env.MONGODB_URI || defaultURI;
    const conn = await mongoose.connect(mongoURI, {
      authSource: 'admin' // Authenticate against admin database
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error('Please verify:');
    console.error('1. MongoDB is running');
    console.error('2. User "adminshivam" exists in admin database');
    console.error('3. Password is correct');
    process.exit(1);
  }
};

export default connectDB;

