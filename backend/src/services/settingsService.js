const UserSettings = require('../models/UserSettings');

const getForUser = async (userId) => {
  let settings = await UserSettings.findOne({ user: userId });
  if (!settings) {
    settings = await UserSettings.create({ user: userId });
  }
  return settings;
};

const updateForUser = async (userId, body = {}) => {
  const allowed = {
    notifications: body.notifications,
    preferences: body.preferences,
  };

  return UserSettings.findOneAndUpdate(
    { user: userId },
    { $set: allowed },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
};

module.exports = { getForUser, updateForUser };
