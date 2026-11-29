const { describe, it, after, afterEach, mock } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { Duplex } = require('node:stream');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-access-control-suite';

const app = require('../src/app');
const { generateToken } = require('../src/utils/jwt');
const userRepository = require('../src/repositories/userRepository');
const orderRepository = require('../src/repositories/orderRepository');
const paymentRepository = require('../src/repositories/paymentRepository');
const Review = require('../src/models/Review');

const USERS = {
  regular: {
    _id: '507f1f77bcf86cd799439011',
    role: 'user',
    email: 'user@example.com',
    isActive: true,
  },
  otherUser: {
    _id: '507f1f77bcf86cd799439012',
    role: 'user',
    email: 'other@example.com',
    isActive: true,
  },
  admin: {
    _id: '507f1f77bcf86cd799439013',
    role: 'admin',
    email: 'admin@example.com',
    isActive: true,
  },
  inactive: {
    _id: '507f1f77bcf86cd799439014',
    role: 'user',
    email: 'inactive@example.com',
    isActive: false,
  },
};

/**
 * In-process HTTP dispatcher for Express `app` (avoids opening TCP sockets).
 */
const request = (method, path, { token, body, headers = {} } = {}) =>
  new Promise((resolve, reject) => {
    const socket = new Duplex({
      read() {},
      write(chunk, encoding, callback) {
        callback();
      },
    });
    socket.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = path;
    req.headers = {
      host: 'localhost',
      ...Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
      ),
    };

    if (token) {
      req.headers.authorization = `Bearer ${token}`;
    }

    let rawBody = null;
    if (body !== undefined) {
      rawBody = Buffer.from(JSON.stringify(body), 'utf8');
      req.headers['content-type'] = 'application/json';
      req.headers['content-length'] = String(rawBody.length);
    }

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const result = origEnd(chunk, encoding, cb);
      const raw = Buffer.concat(chunks).toString('utf8');
      let data = null;
      const bodyStart = raw.indexOf('\r\n\r\n');
      const payload = bodyStart >= 0 ? raw.slice(bodyStart + 4) : raw;
      try {
        data = JSON.parse(payload);
      } catch {
        data = null;
      }
      resolve({ status: res.statusCode, data });
      return result;
    };

    res.on('error', reject);

    app.handle(req, res, (err) => {
      if (err) reject(err);
    });

    process.nextTick(() => {
      if (rawBody) req.push(rawBody);
      req.push(null);
    });
  });

describe('Access Control & Deny-by-Default Regression Suite', () => {
  after(() => {
    mock.restoreAll();
  });

  afterEach(() => {
    mock.restoreAll();
  });

  it('allows explicitly allowlisted public health endpoint without token', async () => {
    const res = await request('GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
  });

  it('enforces deny-by-default (401) on unauthenticated requests to unknown /api routes', async () => {
    const res = await request('GET', '/api/unregistered-internal-endpoint');
    assert.equal(res.status, 401);
    assert.equal(res.data.success, false);
  });

  describe('Unauthenticated requests (401)', () => {
    const protectedEndpoints = [
      // Admin
      ['POST', '/api/admin/catalog/import'],
      ['GET', '/api/admin/settings'],
      ['PUT', '/api/admin/settings'],
      ['GET', '/api/admin/monitoring'],
      // Users
      ['GET', '/api/users/me'],
      ['PUT', '/api/users/me'],
      ['GET', '/api/users'],
      ['GET', '/api/users/507f1f77bcf86cd799439011'],
      ['PUT', '/api/users/507f1f77bcf86cd799439011/role'],
      ['PUT', '/api/users/507f1f77bcf86cd799439011/status'],
      ['DELETE', '/api/users/507f1f77bcf86cd799439011'],
      // Auth protected
      ['POST', '/api/auth/logout'],
      ['PUT', '/api/auth/change-password'],
      // Cart
      ['GET', '/api/cart'],
      ['POST', '/api/cart/items'],
      ['PUT', '/api/cart/items/507f1f77bcf86cd799439021'],
      ['DELETE', '/api/cart/items/507f1f77bcf86cd799439021'],
      ['DELETE', '/api/cart'],
      // Orders
      ['POST', '/api/orders'],
      ['GET', '/api/orders/my-orders'],
      ['GET', '/api/orders/507f1f77bcf86cd799439031'],
      ['DELETE', '/api/orders/507f1f77bcf86cd799439031'],
      ['GET', '/api/orders'],
      ['PUT', '/api/orders/507f1f77bcf86cd799439031/status'],
      // Payments
      ['POST', '/api/payments/initiate'],
      ['POST', '/api/payments/verify/MS_TEST_REF'],
      ['POST', '/api/payments/refund/507f1f77bcf86cd799439041'],
      // Products & Categories (mutations)
      ['POST', '/api/products'],
      ['PUT', '/api/products/507f1f77bcf86cd799439021'],
      ['DELETE', '/api/products/507f1f77bcf86cd799439021'],
      ['POST', '/api/products/upload-image'],
      ['POST', '/api/products/categories'],
      ['PUT', '/api/products/categories/507f1f77bcf86cd799439022'],
      ['DELETE', '/api/products/categories/507f1f77bcf86cd799439022'],
      // Wishlist, Settings, Support, Reviews
      ['GET', '/api/wishlist'],
      ['POST', '/api/wishlist'],
      ['DELETE', '/api/wishlist/507f1f77bcf86cd799439021'],
      ['GET', '/api/settings'],
      ['PUT', '/api/settings'],
      ['POST', '/api/support'],
      ['GET', '/api/support/my'],
      ['GET', '/api/support/507f1f77bcf86cd799439051'],
      ['POST', '/api/reviews/507f1f77bcf86cd799439021'],
      ['PUT', '/api/reviews/507f1f77bcf86cd799439061'],
      ['DELETE', '/api/reviews/507f1f77bcf86cd799439061'],
    ];

    for (const [method, path] of protectedEndpoints) {
      it(`rejects ${method} ${path} without token with 401`, async () => {
        const res = await request(method, path);
        assert.equal(res.status, 401);
        assert.equal(res.data.success, false);
      });
    }

    it('rejects malformed or invalid JWT with 401', async () => {
      const res = await request('GET', '/api/users/me', { token: 'invalid.jwt.token' });
      assert.equal(res.status, 401);
    });

    it('rejects PhonePe callback without X-VERIFY signature with 401', async () => {
      const res = await request('POST', '/api/payments/callback', {
        body: { merchantOrderId: 'MS_123' },
      });
      assert.equal(res.status, 401);
    });
  });

  describe('Token user state checks', () => {
    it('rejects token for deleted/non-existent user with 401', async () => {
      mock.method(userRepository, 'findById', async () => null);
      const token = generateToken({ id: USERS.regular._id });
      const res = await request('GET', '/api/users/me', { token });
      assert.equal(res.status, 401);
    });

    it('rejects token for deactivated user with 403', async () => {
      mock.method(userRepository, 'findById', async () => USERS.inactive);
      const token = generateToken({ id: USERS.inactive._id });
      const res = await request('GET', '/api/users/me', { token });
      assert.equal(res.status, 403);
    });
  });

  describe('Non-admin user forbidden from admin endpoints (403)', () => {
    const adminEndpoints = [
      ['POST', '/api/admin/catalog/import'],
      ['GET', '/api/admin/settings'],
      ['PUT', '/api/admin/settings'],
      ['GET', '/api/admin/monitoring'],
      ['GET', '/api/users'],
      ['GET', '/api/users/507f1f77bcf86cd799439012'],
      ['PUT', '/api/users/507f1f77bcf86cd799439012/role'],
      ['PUT', '/api/users/507f1f77bcf86cd799439012/status'],
      ['DELETE', '/api/users/507f1f77bcf86cd799439012'],
      ['GET', '/api/orders'],
      ['PUT', '/api/orders/507f1f77bcf86cd799439031/status'],
      ['POST', '/api/payments/refund/507f1f77bcf86cd799439041'],
      ['POST', '/api/products'],
      ['PUT', '/api/products/507f1f77bcf86cd799439021'],
      ['DELETE', '/api/products/507f1f77bcf86cd799439021'],
      ['POST', '/api/products/upload-image'],
      ['POST', '/api/products/categories'],
      ['PUT', '/api/products/categories/507f1f77bcf86cd799439022'],
      ['DELETE', '/api/products/categories/507f1f77bcf86cd799439022'],
    ];

    for (const [method, path] of adminEndpoints) {
      it(`denies regular user on ${method} ${path} with 403`, async () => {
        mock.method(userRepository, 'findById', async () => USERS.regular);
        const token = generateToken({ id: USERS.regular._id });
        const res = await request(method, path, { token });
        assert.equal(res.status, 403);
        assert.equal(res.data.success, false);
      });
    }
  });

  describe('Horizontal privilege escalation (IDOR) & Admin self-protection', () => {
    it('prevents user from reading another user order (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.regular);
      mock.method(orderRepository, 'findById', async () => ({
        _id: '507f1f77bcf86cd799439031',
        user: { _id: { toString: () => USERS.otherUser._id } },
      }));

      const token = generateToken({ id: USERS.regular._id });
      const res = await request('GET', '/api/orders/507f1f77bcf86cd799439031', { token });
      assert.equal(res.status, 403);
    });

    it('prevents user from cancelling another user order (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.regular);
      mock.method(orderRepository, 'findById', async () => ({
        _id: '507f1f77bcf86cd799439031',
        user: { _id: { toString: () => USERS.otherUser._id } },
        status: 'pending',
        items: [],
      }));

      const token = generateToken({ id: USERS.regular._id });
      const res = await request('DELETE', '/api/orders/507f1f77bcf86cd799439031', { token });
      assert.equal(res.status, 403);
    });

    it('prevents user from verifying another user payment (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.regular);
      mock.method(paymentRepository, 'findByMerchantRef', async () => ({
        _id: '507f1f77bcf86cd799439041',
        user: { toString: () => USERS.otherUser._id },
        merchantOrderRef: 'MS_OTHER_123',
      }));

      const token = generateToken({ id: USERS.regular._id });
      const res = await request('POST', '/api/payments/verify/MS_OTHER_123', { token });
      assert.equal(res.status, 403);
    });

    it('prevents user from updating another user review (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.regular);
      mock.method(Review, 'findById', async () => ({
        _id: '507f1f77bcf86cd799439061',
        user: { toString: () => USERS.otherUser._id },
      }));

      const token = generateToken({ id: USERS.regular._id });
      const res = await request('PUT', '/api/reviews/507f1f77bcf86cd799439061', {
        token,
        body: { rating: 1 },
      });
      assert.equal(res.status, 403);
    });

    it('prevents admin from modifying their own role (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.admin);
      const token = generateToken({ id: USERS.admin._id });
      const res = await request('PUT', `/api/users/${USERS.admin._id}/role`, {
        token,
        body: { role: 'user' },
      });
      assert.equal(res.status, 403);
    });

    it('prevents admin from deactivating their own account (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.admin);
      const token = generateToken({ id: USERS.admin._id });
      const res = await request('PUT', `/api/users/${USERS.admin._id}/status`, {
        token,
        body: { isActive: false },
      });
      assert.equal(res.status, 403);
    });

    it('prevents admin from deleting their own account (403)', async () => {
      mock.method(userRepository, 'findById', async () => USERS.admin);
      const token = generateToken({ id: USERS.admin._id });
      const res = await request('DELETE', `/api/users/${USERS.admin._id}`, { token });
      assert.equal(res.status, 403);
    });
  });
});
