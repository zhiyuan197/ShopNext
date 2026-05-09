const cartModel = require('../models/cart.model');
const { success, fail } = require('../utils/response');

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
    if (!productId) return res.status(400).json(fail('请指定商品'));
    const cartId = await cartModel.findOrCreateByUserId(req.user.userId);
    await cartModel.addItem(cartId, productId, quantity);
    res.json(success(null, '已加入购物车'));
  } catch (err) {
    next(err);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    await cartModel.updateItemQuantity(req.params.itemId, quantity);
    res.json(success(null, '已更新'));
  } catch (err) {
    next(err);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    await cartModel.removeItem(req.params.itemId);
    res.json(success(null, '已移除'));
  } catch (err) {
    next(err);
  }
};
