const orderModel = require('../models/order.model');
const { success, fail, list } = require('../utils/response');
const { isPositiveInt, parsePagination } = require('../utils/validate');

exports.create = async (req, res, next) => {
  try {
    const { items, receiverName, receiverPhone, shippingAddress, paymentMethod } = req.body;
    if (!items || !items.length) {
      return res.status(400).json(fail('订单商品不能为空'));
    }
    if (!receiverName || !receiverPhone || !shippingAddress) {
      return res.status(400).json(fail('收货信息不完整'));
    }

    // 只接受商品ID和数量；价格一律以数据库为准，忽略前端传的 price
    for (const item of items) {
      if (!isPositiveInt(item.productId) || !isPositiveInt(item.quantity)) {
        return res.status(400).json(fail('商品ID和数量必须是正整数'));
      }
      item.productId = Number(item.productId);
      item.quantity = Number(item.quantity);
    }

    const result = await orderModel.create({
      userId: req.user.userId,
      receiverName,
      receiverPhone,
      shippingAddress,
      paymentMethod: paymentMethod || 'alipay',
      items
    });

    if (!result.success) {
      return res.status(400).json(fail(result.message));
    }

    res.status(201).json(success({ orderId: result.orderId, orderNo: result.orderNo }, '下单成功'));
  } catch (err) {
    next(err);
  }
};

exports.myOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const { page, pageSize } = parsePagination(req.query);
    const { rows, total } = await orderModel.findByUser(req.user.userId, { page, pageSize, status });
    res.json(list(rows, total, page, pageSize));
  } catch (err) {
    next(err);
  }
};

exports.allOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const { page, pageSize } = parsePagination(req.query);
    const { rows, total } = await orderModel.findAll({ page, pageSize, status });
    res.json(list(rows, total, page, pageSize));
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    const order = await orderModel.findById(req.params.id);
    if (!order) return res.status(404).json(fail('订单不存在'));

    // 普通用户只能看自己的订单
    if (req.user.role !== 'admin' && order.user_id !== req.user.userId) {
      return res.status(403).json(fail('无权查看此订单'));
    }

    res.json(success(order));
  } catch (err) {
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await orderModel.findById(req.params.id);
    if (!order) return res.status(404).json(fail('订单不存在'));
    await orderModel.updateStatus(req.params.id, status);
    res.json(success(null, '状态更新成功'));
  } catch (err) {
    next(err);
  }
};
