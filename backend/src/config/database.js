const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;
    
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in .env file');
    }
    
    console.log('Attempting to connect to MongoDB...');
    console.log('Database URI:', mongoURI);
    
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    
    console.log(`✅ MongoDB connected successfully!`);
    console.log(`Database: ${conn.connection.db.databaseName}`);
    console.log(`Host: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error('Make sure:');
    console.error('1. MongoDB is running');
    console.error('2. .env file has correct MONGODB_URI');
    console.error('3. Connection string format is correct');
    process.exit(1);
  }
};

module.exports = connectDB;
