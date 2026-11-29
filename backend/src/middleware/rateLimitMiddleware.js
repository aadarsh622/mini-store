// middleware/rateLimitMiddleware.js
// Simple in-memory rate limiter for sensitive endpoints (login, forgot-password).
// In production with multiple workers, replace with redis-based rate limiting
// (e.g. express-rate-limit + rate-limit-redis) for a shared counter.
const AppError = require('../utils/AppError');

/**
 * createRateLimiter(options)
 * Returns an Express middleware that limits requests per IP within a time window.
 *
 * @param {object} options
 * @param {number} options.windowMs   - Time window in milliseconds (default: 15 min)
 * @param {number} options.maxHits    - Max requests per window per IP (default: 10)
 * @param {string} options.message    - Error message on rate limit breach
 */
const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  maxHits = 10,
  message = 'Too many requests, please try again later',
} = {}) => {
  // Map: ip -> { count, resetAt }
  const store = new Map();

  // Periodic cleanup so the map doesn't grow unboundedly in long-running processes
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(ip);
    }
  }, windowMs);
  // Allow Node.js to exit cleanly even if the interval is still active
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();

    let entry = store.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      store.set(ip, entry);
    }

    entry.count += 1;

    // Set standard rate-limit headers
    res.setHeader('X-RateLimit-Limit', maxHits);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxHits - entry.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil(entry.resetAt / 1000));

    if (entry.count > maxHits) {
      return next(new AppError(message, 429));
    }

    next();
  };
};

// Pre-configured limiters
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxHits: 10,
  message: 'Too many login attempts. Please wait 15 minutes before trying again.',
});

const passwordResetLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxHits: 5,
  message: 'Too many password reset requests. Please wait an hour before trying again.',
});

module.exports = { createRateLimiter, authLimiter, passwordResetLimiter };
