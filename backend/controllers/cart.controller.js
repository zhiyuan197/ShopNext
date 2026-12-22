const cartModel = require('../models/cart.model');
const { success, fail } = require('../utils/response');
const { isPositiveInt } = require('../utils/validate');

exports.getCart = async (req, res, next) => {
  try {
    const cartId = await cartModel.findOrCreateByUserId(req.user.userId);
    const items = await cartModel.getItems(cartId);
    const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    res.json(success({ cartId, items, total }));
  } catch (err) {
    next(err);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!isPositiveInt(productId)) return res.status(400).json(fail('请指定商品'));
    if (!isPositiveInt(quantity)) return res.status(400).json(fail('数量必须是正整数'));
    const cartId = await cartModel.findOrCreateByUserId(req.user.userId);
    await cartModel.addItem(cartId, Number(productId), Number(quantity));
    res.json(success(null, '已加入购物车'));
  } catch (err) {
    next(err);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (!isPositiveInt(quantity)) return res.status(400).json(fail('数量必须是正整数'));
    const affected = await cartModel.updateItemQuantity(req.params.itemId, Number(quantity), req.user.userId);
    if (!affected) return res.status(404).json(fail('购物车商品不存在'));
    res.json(success(null, '已更新'));
  } catch (err) {
    next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const affected = await cartModel.removeItem(req.params.itemId, req.user.userId);
    if (!affected) return res.status(404).json(fail('购物车商品不存在'));
    res.json(success(null, '已移除'));
  } catch (err) {
    next(err);
  }
};
