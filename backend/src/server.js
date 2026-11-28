// server.js
// Entry point — connects to the database, then starts the HTTP server.
// Run with: node src/server.js  (or `npm run dev` for nodemon)
const app = require('./app');
const environment = require('./config/environment');
const { connectDatabase } = require('./config/database');

const shutdown = (server, code) => {
  if (!server) {
    process.exit(code);
    return;
  }
  server.close(() => process.exit(code));
};

const start = async () => {
  try {
    await connectDatabase();
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }

  const server = app.listen(environment.PORT, environment.HOST, () => {
    console.log(
      `Server running in ${environment.NODE_ENV} mode on ${environment.HOST}:${environment.PORT}`
    );
  });

  server.on('error', (err) => {
    console.error('HTTP server error:', err.message);
    process.exit(1);
  });

  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err?.message || err);
    shutdown(server, 1);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err?.message || err);
    shutdown(server, 1);
  });

  process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    shutdown(server, 0);
  });

  process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully...');
    shutdown(server, 0);
  });
};

start();
