const settingsService = require('../services/settingsService');
const response = require('../utils/response');
const { wrapHandlers } = require('../utils/asyncHandler');

const get = async (req, res) => {
  const settings = await settingsService.getForUser(req.user.id);
  return response.success(res, { data: settings });
};

const update = async (req, res) => {
  const settings = await settingsService.updateForUser(req.user.id, req.body);
  return response.success(res, { message: 'Settings updated', data: settings });
};

module.exports = wrapHandlers({ get, update });
