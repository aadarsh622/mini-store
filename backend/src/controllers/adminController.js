const adminService = require('../services/adminService');
const response = require('../utils/response');
const { wrapHandlers } = require('../utils/asyncHandler');

const importWebCatalog = async (req, res) => {
  const result = await adminService.importWebCatalog();
  return response.success(res, {
    message: `${result.imported} products imported from the web catalog`,
    data: result,
  });
};

const getStoreSettings = async (req, res) => {
  const settings = await adminService.getStoreSettings();
  return response.success(res, { data: settings });
};

const updateStoreSettings = async (req, res) => {
  const settings = await adminService.updateStoreSettings(req.body);
  return response.success(res, { message: 'Store settings updated', data: settings });
};

const getMonitoring = async (req, res) => {
  const data = await adminService.getMonitoring();
  return response.success(res, { data });
};

module.exports = wrapHandlers({
  importWebCatalog,
  getStoreSettings,
  updateStoreSettings,
  getMonitoring,
});
