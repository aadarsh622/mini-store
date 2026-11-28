// controllers/productController.js
// Controller — product catalog CRUD + listing/search/filter endpoints.
// Category management is folded in here (rather than a separate controller)
// since categories only exist to support the product catalog.
const productService = require('../services/productService');
const imageStorageService = require('../services/imageStorageService');
const response = require('../utils/response');
const { wrapHandlers } = require('../utils/asyncHandler');

const createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body);
    return response.created(res, { message: 'Product created', data: product });
  } catch (err) {
    next(err);
  }
};

const listProducts = async (req, res, next) => {
  try {
    const { page, limit, category, minPrice, maxPrice, search } = req.query;
    const result = await productService.listProducts({
      page,
      limit,
      category,
      minPrice,
      maxPrice,
      search,
    });
    return response.success(res, { data: result });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    return response.success(res, { data: product });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    return response.success(res, { message: 'Product updated', data: product });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);
    return response.success(res, { message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
};

const getProductsByCategory = async (req, res, next) => {
  try {
    const products = await productService.getProductsByCategory(req.params.categoryId);
    return response.success(res, { data: products });
  } catch (err) {
    next(err);
  }
};

const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return response.error(res, { message: 'No file uploaded', statusCode: 400 });
    }
    const image = await imageStorageService.uploadProductImage(req.file);
    return response.success(res, { message: 'Image uploaded', data: image });
  } catch (err) {
    next(err);
  }
};

// --- Category management (admin) ---

const createCategory = async (req, res) => {
  const category = await productService.createCategory(req.body);
  return response.created(res, { message: 'Category created', data: category });
};

const listCategories = async (req, res) => {
  const categories = await productService.listCategories();
  return response.success(res, { data: categories });
};

const updateCategory = async (req, res) => {
  const category = await productService.updateCategory(req.params.id, req.body);
  return response.success(res, { message: 'Category updated', data: category });
};

const deleteCategory = async (req, res) => {
  await productService.deleteCategory(req.params.id);
  return response.success(res, { message: 'Category deleted' });
};

module.exports = wrapHandlers({
  createProduct,
  listProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  uploadProductImage,
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
});
