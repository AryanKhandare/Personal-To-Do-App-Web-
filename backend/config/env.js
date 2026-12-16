const dotenv = require('dotenv');

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri:
    process.env.MONGODB_URI ||
    (isTest ? '' : 'mongodb://127.0.0.1:27017/getfly_todo'),
  jwtSecret:
    process.env.JWT_SECRET ||
    (isTest ? 'test-jwt-secret-key-for-automated-suite-only' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};

function validateEnv() {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  if (!env.mongoUri && !isTest) {
    throw new Error('MONGODB_URI environment variable is required.');
  }
}

module.exports = { env, validateEnv };
