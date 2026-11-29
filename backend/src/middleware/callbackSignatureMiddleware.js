// middleware/callbackSignatureMiddleware.js
// Verifies the X-VERIFY (checksum) header sent by PhonePe on server-to-server callbacks.
// A missing or mismatched checksum is rejected with 401 before the controller runs.
// Reference: PhonePe Pay API — Callback Verification docs.
const crypto = require('crypto');
const environment = require('../config/environment');
const AppError = require('../utils/AppError');

const PHONEPE = environment.PHONEPE;

/**
 * verifyPhonePeCallback
 * Expects PhonePe to send:
 *   Header: X-VERIFY = sha256(base64Body + saltKey) + "###" + saltIndex
 * We reconstruct the checksum and compare with constant-time comparison.
 */
const verifyPhonePeCallback = (req, res, next) => {
  try {
    const xVerifyHeader = req.headers['x-verify'];
    if (!xVerifyHeader) {
      return next(new AppError('Missing X-VERIFY header on callback', 401));
    }

    const [receivedChecksum] = xVerifyHeader.split('###');
    if (!receivedChecksum) {
      return next(new AppError('Malformed X-VERIFY header', 401));
    }

    // PhonePe sends a base64-encoded JSON body in req.body.response
    const base64Body = req.body?.response || '';
    const stringToHash = `${base64Body}${PHONEPE.SALT_KEY}`;
    const expectedChecksum = crypto.createHash('sha256').update(stringToHash).digest('hex');

    const expected = Buffer.from(expectedChecksum, 'utf8');
    const received = Buffer.from(receivedChecksum, 'utf8');

    // Constant-time comparison to prevent timing attacks
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
      return next(new AppError('Callback signature verification failed', 401));
    }

    next();
  } catch (err) {
    next(new AppError('Callback signature verification error', 401));
  }
};

module.exports = { verifyPhonePeCallback };
