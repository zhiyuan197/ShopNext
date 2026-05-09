const addressModel = require('../models/address.model');
const { success, fail } = require('../utils/response');

exports.list = async (req, res, next) => {
  try {
    const addresses = await addressModel.findByUser(req.user.userId);
    res.json(success(addresses));
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const id = await addressModel.create({ ...req.body, userId: req.user.userId });
    res.status(201).json(success({ addressId: id }, '添加成功'));
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const addr = await addressModel.findById(req.params.id);
    if (!addr || addr.user_id !== req.user.userId) {
      return res.status(403).json(fail('无权操作'));
    }
    await addressModel.update(req.params.id, { ...req.body, userId: req.user.userId });
    res.json(success(null, '更新成功'));
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const addr = await addressModel.findById(req.params.id);
    if (!addr || addr.user_id !== req.user.userId) {
      return res.status(403).json(fail('无权操作'));
    }
    await addressModel.remove(req.params.id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    next(err);
  }
};
