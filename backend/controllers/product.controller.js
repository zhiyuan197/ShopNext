const productModel = require('../models/product.model');
const reviewModel = require('../models/review.model');
const { success, fail, list } = require('../utils/response');

exports.list = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 20, categoryId, keyword, status } = req.query;
    const { rows, total } = await productModel.findAll({
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      categoryId: categoryId ? parseInt(categoryId) : null,
      keyword,
      status: req.user?.role === 'admin' ? (status || undefined) : 'active'
    });
    res.json(list(rows, total, parseInt(page), parseInt(pageSize)));
  } catch (err) {
    next(err);
  }
};

exports.detail = async (req, res, next) => {
  try {
    const product = await productModel.findById(req.params.id);
    if (!product) return res.status(404).json(fail('商品不存在'));
    const rating = await reviewModel.getAvgRating(req.params.id);
    res.json(success({ ...product, ...rating }));
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const id = await productModel.create(req.body);
    res.status(201).json(success({ productId: id }, '创建成功'));
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    await productModel.update(req.params.id, req.body);
    res.json(success(null, '更新成功'));
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await productModel.remove(req.params.id);
    res.json(success(null, '删除成功'));
  } catch (err) {
    next(err);
  }
};
