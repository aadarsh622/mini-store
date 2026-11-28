const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const emptyWishlist = (userId) => ({ user: userId, products: [] });

const getWishlist = async (userId) => {
  const wishlist = await Wishlist.findOne({ user: userId }).populate('products');
  return wishlist || emptyWishlist(userId);
};

const addProduct = async (userId, productId) => {
  if (!productId) throw new AppError('productId is required', 400);
  if (!(await Product.findById(productId))) throw new AppError('Product not found', 404);

  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }

  if (!wishlist.products.some((id) => id.toString() === productId)) {
    wishlist.products.push(productId);
  }

  await wishlist.save();
  await wishlist.populate('products');
  return wishlist;
};

const removeProduct = async (userId, productId) => {
  const wishlist = await Wishlist.findOne({ user: userId });
  if (wishlist) {
    wishlist.products = wishlist.products.filter((id) => id.toString() !== productId);
    await wishlist.save();
    await wishlist.populate('products');
  }

  return wishlist || { products: [] };
};

module.exports = { getWishlist, addProduct, removeProduct };
