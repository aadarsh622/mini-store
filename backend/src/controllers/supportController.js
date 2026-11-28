const supportService = require('../services/supportService');
const response = require('../utils/response');
const { wrapHandlers } = require('../utils/asyncHandler');

const create = async (req, res) => {
  const ticket = await supportService.createTicket(req.user.id, req.body);
  return response.created(res, { message: 'Support request submitted', data: ticket });
};

const mine = async (req, res) => {
  const tickets = await supportService.listMine(req.user.id);
  return response.success(res, { data: tickets });
};

const one = async (req, res) => {
  const ticket = await supportService.getMine(req.user.id, req.params.id);
  return response.success(res, { data: ticket });
};

module.exports = wrapHandlers({ create, mine, one });
