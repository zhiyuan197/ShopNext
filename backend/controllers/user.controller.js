const userModel = require('../models/user.model');
const { success, fail } = require('../utils/response');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await userModel.findById(req.user.userId);
    if (!user) return res.status(404).json(fail('用户不存在'));
    res.json(success(user));
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { phone, avatarUrl } = req.body;
    await userModel.updateProfile(req.user.userId, { phone, avatarUrl });
    res.json(success(null, '更新成功'));
  } catch (err) {
    next(err);
  }
};
