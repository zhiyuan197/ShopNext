const orderModel = require('../models/order.model');
const { success, fail, list } = require('../utils/response');

exports.create = async (req, res, next) => {
  try {
    const { items, receiverName, receiverPhone, shippingAddress, paymentMethod } = req.body;
    if (!items || !items.length) {
      return res.status(400).json(fail('订单商品不能为空'));
    }
    if (!receiverName || !receiverPhone || !shippingAddress) {
      return res.status(400).json(fail('收货信息不完整'));
    }

    let totalAmount = 0;
    for (const item of items) {
      totalAmount += item.quantity * item.price;
    }
    totalAmount = Math.round(totalAmount * 100) / 100;

    const result = await orderModel.create({
      userId: req.user.userId,
      totalAmount,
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
    const { page = 1, pageSize = 20, status } = req.query;
    const { rows, total } = await orderModel.findByUser(req.user.userId, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      status
    });
    res.json(list(rows, total, parseInt(page), parseInt(pageSize)));
  } catch (err) {
    next(err);
  }
};

exports.allOrders = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 20, status } = req.query;
    const { rows, total } = await orderModel.findAll({
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      status
    });
    res.json(list(rows, total, parseInt(page), parseInt(pageSize)));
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
