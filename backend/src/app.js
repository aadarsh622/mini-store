// app.js
// Express application setup — registers global middleware and mounts routes.
// Kept separate from server.js so the app can be imported in tests without
// actually binding to a port.
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');

const environment = require('./config/environment');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { trackActivity } = require('./utils/activityMonitor');

// Ensure the uploads directory exists so multer/static-serving never fail
// with ENOENT on a fresh checkout (the folder only ships with a .gitkeep).
if (!fs.existsSync(environment.UPLOAD_PATH)) {
  fs.mkdirSync(environment.UPLOAD_PATH, { recursive: true });
}

const apiRoutes = require('./routes');

const app = express();

// Render (and most PaaS) terminate TLS at a reverse proxy
app.set('trust proxy', 1);

// --- Global middleware ---
const allowedOrigins = new Set(environment.CLIENT_ORIGINS);
app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser clients (curl, server-to-server, health checks)
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(trackActivity);

if (environment.NODE_ENV !== 'test') {
  app.use(morgan(environment.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Serve uploaded product images statically
app.use('/uploads', express.static(environment.UPLOAD_PATH));

// --- Health checks ---
// Root responds to Render (and other PaaS) probes that hit GET/HEAD /
app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Mini Store API is running' });
});

app.use('/api', apiRoutes);

// --- 404 + global error handler (must be last) ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;
