// Single registry for the HTTP API. Add a feature by creating a router
// and mounting it here — app.js stays unaware of individual resources.
const express = require('express');

const { requireAuthByDefault } = require('../middleware/accessControlMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const productRoutes = require('./productRoutes');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');
const paymentRoutes = require('./paymentRoutes');
const wishlistRoutes = require('./wishlistRoutes');
const settingsRoutes = require('./settingsRoutes');
const supportRoutes = require('./supportRoutes');
const reviewRoutes = require('./reviewRoutes');
const catalogRoutes = require('./catalogRoutes');
const adminRoutes = require('./adminRoutes');

const api = express.Router();

// Deny-by-default: require authentication on all /api routes unless explicitly allowlisted
api.use(requireAuthByDefault);

api.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running' });
});

api.use('/auth', authRoutes);
api.use('/users', userRoutes);
api.use('/products', productRoutes);
api.use('/cart', cartRoutes);
api.use('/orders', orderRoutes);
api.use('/payments', paymentRoutes);
api.use('/wishlist', wishlistRoutes);
api.use('/settings', settingsRoutes);
api.use('/support', supportRoutes);
api.use('/reviews', reviewRoutes);
api.use('/catalog', catalogRoutes);
api.use('/admin', protect, adminOnly, adminRoutes);

module.exports = api;
