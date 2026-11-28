const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

const refreshProductRating = async (productId) => {
  const [stats] = await Review.aggregate([
    { $match: { product: mongoose.Types.ObjectId.createFromHexString(String(productId)) } },
    { $group: { _id: null, rate: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, {
    rating: { rate: stats?.rate || 0, count: stats?.count || 0 },
  });
};

const listByProduct = (productId) =>
  Review.find({ product: productId }).populate('user', 'name').sort({ createdAt: -1 });

const createReview = async (productId, userId, { rating, comment }) => {
  if (!(await Product.exists({ _id: productId }))) throw new AppError('Product not found', 404);

  const review = await Review.create({
    product: productId,
    user: userId,
    rating,
    comment,
  });
  await refreshProductRating(productId);
  return review;
};

const updateReview = async (reviewId, user, { rating, comment }) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new AppError('Review not found', 404);
  if (review.user.toString() !== user.id && user.role !== 'admin') {
    throw new AppError('Not authorized to edit this review', 403);
  }

  if (rating !== undefined) review.rating = rating;
  if (comment !== undefined) review.comment = comment;
  await review.save();
  await refreshProductRating(review.product);
  return review;
};

const deleteReview = async (reviewId, user) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new AppError('Review not found', 404);
  if (review.user.toString() !== user.id && user.role !== 'admin') {
    throw new AppError('Not authorized to delete this review', 403);
  }

  await review.deleteOne();
  await refreshProductRating(review.product);
};

module.exports = { listByProduct, createReview, updateReview, deleteReview };
