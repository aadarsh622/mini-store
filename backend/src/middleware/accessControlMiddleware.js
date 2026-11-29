// middleware/accessControlMiddleware.js
// Central deny-by-default access control gate for /api routes.
// Every endpoint under /api requires a valid authenticated user (via `protect`)
// UNLESS it is explicitly listed in PUBLIC_ROUTES or SIGNATURE_AUTH_ROUTES.
const { protect } = require('./authMiddleware');

/**
 * Explicit allowlist of unauthenticated public endpoints.
 * Only exact method + path regex matches are permitted without a JWT.
 */
const PUBLIC_ROUTES = [
  { method: 'GET', pattern: /^\/health\/?$/ },

  // Auth lifecycle (public)
  { method: 'POST', pattern: /^\/auth\/register\/?$/ },
  { method: 'POST', pattern: /^\/auth\/login\/?$/ },
  { method: 'POST', pattern: /^\/auth\/forgot-password\/?$/ },
  { method: 'GET', pattern: /^\/auth\/reset-password\/[^/]+\/?$/ },
  { method: 'POST', pattern: /^\/auth\/reset-password\/[^/]+\/?$/ },

  // Public catalog & product browsing (read-only)
  { method: 'GET', pattern: /^\/products\/?$/ },
  { method: 'GET', pattern: /^\/products\/categories\/?$/ },
  { method: 'GET', pattern: /^\/products\/category\/[^/]+\/?$/ },
  { method: 'GET', pattern: /^\/products\/[^/]+\/?$/ },
  { method: 'GET', pattern: /^\/catalog\/categories\/?$/ },
  { method: 'GET', pattern: /^\/catalog\/categories\/[^/]+\/?$/ },

  // Public product reviews (read-only)
  { method: 'GET', pattern: /^\/reviews\/[^/]+\/?$/ },
];

/**
 * Endpoints authenticated by gateway signature/checksum rather than user JWT.
 * Route-level signature verification middleware must still run on these routes.
 */
const SIGNATURE_AUTH_ROUTES = [{ method: 'POST', pattern: /^\/payments\/callback\/?$/ }];

const matchesAllowlist = (allowlist, method, path) =>
  allowlist.some((rule) => rule.method === method && rule.pattern.test(path));

/**
 * Deny-by-default authentication gate.
 * Mount at the root of `/api` before feature routers.
 */
const requireAuthByDefault = (req, res, next) => {
  const method = req.method.toUpperCase();
  const path = req.path;

  if (matchesAllowlist(PUBLIC_ROUTES, method, path)) {
    return next();
  }

  if (matchesAllowlist(SIGNATURE_AUTH_ROUTES, method, path)) {
    return next();
  }

  return protect(req, res, next);
};

module.exports = {
  requireAuthByDefault,
  PUBLIC_ROUTES,
  SIGNATURE_AUTH_ROUTES,
};
