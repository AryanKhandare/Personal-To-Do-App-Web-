const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');

async function startServer() {
  try {
    validateEnv();
    await connectDB(env.mongoUri);
    console.log('MongoDB connected successfully.');

    const server = app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port}`);
    });

    const shutdown = () => {
      server.close(() => {
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
