const wishlistService = require('../services/wishlistService');
const response = require('../utils/response');
const { wrapHandlers } = require('../utils/asyncHandler');

const getWishlist = async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user.id);
  return response.success(res, { data: wishlist });
};

const addProduct = async (req, res) => {
  const wishlist = await wishlistService.addProduct(req.user.id, req.body.productId);
  return response.success(res, { message: 'Added to wishlist', data: wishlist });
};

const removeProduct = async (req, res) => {
  const wishlist = await wishlistService.removeProduct(req.user.id, req.params.productId);
  return response.success(res, { message: 'Removed from wishlist', data: wishlist });
};

module.exports = wrapHandlers({ getWishlist, addProduct, removeProduct });
