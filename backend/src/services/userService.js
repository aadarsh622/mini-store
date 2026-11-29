// services/userService.js
// Service — business logic for managing users (profile + admin user management)
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');

const getProfile = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const updateProfile = async (userId, updates = {}) => {
  // Prevent privilege escalation / unwanted field updates via profile endpoint
  const allowedUpdates = {};
  if (updates.name !== undefined) allowedUpdates.name = updates.name;
  if (updates.phone !== undefined) allowedUpdates.phone = updates.phone;
  if (updates.address !== undefined) allowedUpdates.address = updates.address;

  const user = await userRepository.updateById(userId, allowedUpdates);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const listUsers = async ({ page = 1, limit = 20 } = {}) => {
  // page/limit arrive as strings from req.query — coerce to safe integers
  // before doing arithmetic or handing them to Mongoose's skip()/limit().
  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 20, 1);
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    userRepository.findAll({ skip, limit: limitNum }),
    userRepository.count(),
  ]);
  return { users, total, page: pageNum, pages: Math.ceil(total / limitNum) };
};

const getUserById = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const updateUserRole = async (userId, role, requesterId) => {
  if (!['user', 'admin'].includes(role)) {
    throw new AppError('Invalid role', 400);
  }
  // Prevent self-escalation: an admin cannot modify their own role
  if (userId === requesterId) {
    throw new AppError('Admins cannot change their own role', 403);
  }
  const user = await userRepository.updateById(userId, { role });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const setUserActiveStatus = async (userId, isActive, requesterId) => {
  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean', 400);
  }
  if (userId === requesterId && isActive === false) {
    throw new AppError('Admins cannot deactivate their own account', 403);
  }
  const user = await userRepository.updateById(userId, { isActive });
  if (!user) throw new AppError('User not found', 404);
  return user;
};

const deleteUser = async (userId, requesterId) => {
  if (userId === requesterId) {
    throw new AppError('Admins cannot delete their own account', 403);
  }
  const user = await userRepository.deleteById(userId);
  if (!user) throw new AppError('User not found', 404);
  return user;
};

module.exports = {
  getProfile,
  updateProfile,
  listUsers,
  getUserById,
  updateUserRole,
  setUserActiveStatus,
  deleteUser,
};
