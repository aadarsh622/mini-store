const reviewService = require('../services/reviewService');
const response = require('../utils/response');
const { wrapHandlers } = require('../utils/asyncHandler');

const list = async (req, res) => {
  const reviews = await reviewService.listByProduct(req.params.productId);
  return response.success(res, { data: reviews });
};

const create = async (req, res) => {
  const review = await reviewService.createReview(req.params.productId, req.user.id, req.body);
  return response.created(res, { message: 'Review created', data: review });
};

const update = async (req, res) => {
  const review = await reviewService.updateReview(req.params.id, req.user, req.body);
  return response.success(res, { message: 'Review updated', data: review });
};

const remove = async (req, res) => {
  await reviewService.deleteReview(req.params.id, req.user);
  return response.success(res, { message: 'Review deleted' });
};

module.exports = wrapHandlers({ list, create, update, remove });
