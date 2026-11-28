const express = require('express');
const categories = require('../data/storeCategories');
const AppError = require('../utils/AppError');
const response = require('../utils/response');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    return response.success(res, { data: categories });
  })
);

router.get(
  '/categories/:slug',
  asyncHandler(async (req, res) => {
    const category = categories.find(({ slug }) => slug === req.params.slug.toLowerCase());
    if (!category) throw new AppError('Category not found', 404);
    return response.success(res, { data: category });
  })
);

module.exports = router;
