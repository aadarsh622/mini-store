
// src/server.js

require('dotenv').config();

const environment = require('./config/environment');
const app = require('./app');
const { connectDatabase } = require('./config/database');

const startServer = async () => {
  try {
    // Connect to MongoDB first
    await connectDatabase();

    console.log('MongoDB connected successfully.');

    // Render provides PORT automatically
    const PORT = process.env.PORT || environment.PORT;

    // Always bind to all network interfaces on Render
    const HOST = '0.0.0.0';

    const server = app.listen(PORT, HOST, () => {
      console.log('=================================');
      console.log('MINI STORE BACKEND STARTED');
      console.log(`Environment: ${environment.NODE_ENV}`);
      console.log(`Host: ${HOST}`);
      console.log(`Port: ${PORT}`);
      console.log('=================================');
    });

    // Handle HTTP server errors
    server.on('error', (error) => {
      console.error('HTTP server error:', error);
      process.exit(1);
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(`${signal} received. Closing server...`);

      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forced shutdown.');
        process.exit(1);
      }, 10000).unref();
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('Mini Store startup failed:', error);
    process.exit(1);
  }
};

startServer();
