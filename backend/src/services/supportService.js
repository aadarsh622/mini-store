const SupportTicket = require('../models/SupportTicket');
const AppError = require('../utils/AppError');

const createTicket = async (userId, { subject, message, category }) => {
  if (!subject || !message) {
    throw new AppError('subject and message are required', 400);
  }

  return SupportTicket.create({
    user: userId,
    subject,
    message,
    category,
  });
};

const listMine = (userId) => SupportTicket.find({ user: userId }).sort({ createdAt: -1 });

const getMine = async (userId, ticketId) => {
  const ticket = await SupportTicket.findOne({ _id: ticketId, user: userId });
  if (!ticket) throw new AppError('Ticket not found', 404);
  return ticket;
};

module.exports = { createTicket, listMine, getMine };
